import { NextResponse } from "next/server";
import zlib from "zlib";
import { parseBankStatementText } from "@/lib/bankParser";
import { checkRateLimit, isSameOriginRequest } from "@/lib/security";

const MAX_INFLATE_BYTES = 2 * 1024 * 1024; // 2 MB per stream (zip-bomb defense)
const MAX_TOTAL_DECODED_BYTES = 8 * 1024 * 1024; // 8 MB total
const MAX_PDF_STREAMS = 80;

function decodePdfLiteral(str: string): string {
  return str
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\");
}

function extractTextFromPdfStream(content: string): string[] {
  const lines: string[] = [];

  // Match TJ arrays: [(Bravo ) -20 (Market)] TJ
  const tjArrayRegex = /\[((?:[^\]\\]|\\.)*?)\]\s*TJ/g;
  let match: RegExpExecArray | null;
  while ((match = tjArrayRegex.exec(content)) !== null) {
    const inner = match[1];
    const parts: string[] = [];
    const strRegex = /\(((?:[^)\\]|\\.)*)\)/g;
    let sm: RegExpExecArray | null;
    while ((sm = strRegex.exec(inner)) !== null) {
      parts.push(decodePdfLiteral(sm[1]));
    }
    const joined = parts.join("").trim();
    if (joined) lines.push(joined);
  }

  // Match simple Tj strings: (12.12.2026 Bravo -14.50 AZN) Tj
  const tjRegex = /\(((?:[^)\\]|\\.)*)\)\s*Tj/g;
  while ((match = tjRegex.exec(content)) !== null) {
    const text = decodePdfLiteral(match[1]).trim();
    if (text) lines.push(text);
  }

  return lines;
}

function extractTextFromPdfBuffer(buffer: Buffer): string {
  const raw = buffer.toString("latin1");
  const extractedChunks: string[] = [];

  // Scan PDF stream ... endstream blocks with strict zip-bomb caps
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;
  let streamCount = 0;
  let totalDecoded = 0;

  while ((match = streamRegex.exec(raw)) !== null) {
    if (streamCount >= MAX_PDF_STREAMS || totalDecoded >= MAX_TOTAL_DECODED_BYTES) {
      break;
    }
    streamCount += 1;
    const streamData = Buffer.from(match[1], "latin1");
    let decoded = "";

    try {
      decoded = zlib
        .inflateSync(streamData, { maxOutputLength: MAX_INFLATE_BYTES })
        .toString("utf8");
    } catch {
      try {
        decoded = zlib
          .inflateRawSync(streamData, { maxOutputLength: MAX_INFLATE_BYTES })
          .toString("utf8");
      } catch {
        decoded = streamData.subarray(0, MAX_INFLATE_BYTES).toString("utf8");
      }
    }

    totalDecoded += decoded.length;
    if (decoded.includes("Tj") || decoded.includes("TJ")) {
      extractedChunks.push(...extractTextFromPdfStream(decoded));
    }
  }

  // Group short PDF text tokens into lines by joining tokens until a new date or amount ends a row
  const mergedLines: string[] = [];
  let currentLine = "";

  for (const chunk of extractedChunks) {
    const trimmed = chunk.trim();
    if (!trimmed) continue;

    if (
      /^\d{1,4}[./-]\d{1,2}[./-]\d{2,4}/.test(trimmed) &&
      currentLine.length > 0
    ) {
      mergedLines.push(currentLine.trim());
      currentLine = trimmed;
    } else {
      currentLine = currentLine ? `${currentLine} ${trimmed}` : trimmed;
      if (/(?:azn|₼)\s*$/i.test(currentLine) && currentLine.length > 14) {
        mergedLines.push(currentLine.trim());
        currentLine = "";
      }
    }
  }
  if (currentLine.trim()) mergedLines.push(currentLine.trim());

  if (mergedLines.length > 0) {
    return mergedLines.join("\n");
  }

  // Fallback to raw ASCII lines if uncompressed
  return raw;
}

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "İcazəsiz sorğu mənbəyi." },
      { status: 403 }
    );
  }

  const rl = checkRateLimit(req, "parse_statement", 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Çox sayda fayl yükləmə sorğusu. Bir az sonra yenidən yoxlayın." },
      { status: 429 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Fayl tapılmadı. CSV, TXT və ya PDF çıxarış seçin." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Fayl ölçüsü 5 MB-dan böyük olmamalıdır." },
        { status: 400 }
      );
    }

    const filename = file.name.toLowerCase();
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let text = "";
    if (filename.endsWith(".pdf") || file.type === "application/pdf") {
      text = extractTextFromPdfBuffer(buffer);
    } else {
      text = buffer.toString("utf8");
    }

    const items = parseBankStatementText(text);

    if (items.length === 0) {
      return NextResponse.json(
        {
          items: [],
          message:
            filename.endsWith(".pdf")
              ? "Bu PDF skan/şəkil formatındadır və ya şifrələnmiş mətn cədvəli işlədir. Birbank/ABB tətbiqindən CSV/Excel seçin və ya SMS mətnini yapışdırın."
              : "Faylda uyğun xərc sətirləri tapılmadı.",
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      items,
      count: items.length,
      source: filename.endsWith(".pdf") ? "pdf" : "csv",
    });
  } catch (error) {
    console.error("Statement parse error:", error);
    return NextResponse.json(
      { error: "Fayl oxunarkən xəta baş verdi." },
      { status: 500 }
    );
  }
}
