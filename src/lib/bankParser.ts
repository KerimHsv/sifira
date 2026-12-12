import { detectCategoryAz } from "./finance";
import { Transaction } from "./types";

export interface ParsedBankItem {
  id: string;
  date: string;
  merchant: string;
  category: string;
  amount: number;
  bank?: string;
  isLikelySubscription?: boolean;
  rawLine?: string;
}

const SUBSCRIPTION_KEYWORDS = [
  "netflix",
  "spotify",
  "youtube",
  "chatgpt",
  "openai",
  "icloud",
  "apple.com/bill",
  "wolt+",
  "wolt plus",
  "canva",
  "adobe",
  "figma",
  "telegram premium",
  "google one",
  "playstation",
  "xbox",
  "azercell",
  "bakcell",
];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function normalizeAzDate(raw?: string): string {
  if (!raw) return todayIso();
  const s = raw.trim();
  // YYYY-MM-DD
  const iso = s.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (iso) {
    return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  }
  // DD.MM.YYYY or DD/MM/YYYY or DD-MM-YYYY
  const dmy = s.match(/(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})/);
  if (dmy) {
    const year = dmy[3].length === 2 ? `20${dmy[3]}` : dmy[3];
    return `${year}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  }
  return todayIso();
}

function detectBankName(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (lower.includes("kapital") || lower.includes("birbank") || lower.includes("birkart")) {
    return "Kapital Bank / Birbank";
  }
  if (lower.includes("abb") || lower.includes("ibar") || lower.includes("tamkart")) {
    return "ABB";
  }
  if (lower.includes("leobank") || lower.includes("leo bank")) {
    return "LeoBank";
  }
  if (lower.includes("ubank") || lower.includes("unibank") || lower.includes("ucard")) {
    return "Unibank";
  }
  if (lower.includes("pasha") || lower.includes("paşa") || lower.includes("m10")) {
    return "Paşa Bank / m10";
  }
  if (lower.includes("rabitabank") || lower.includes("rabitə")) {
    return "Rabitəbank";
  }
  if (lower.includes("yelo")) {
    return "Yelo Bank";
  }
  if (lower.includes("apple pay")) {
    return "Apple Pay";
  }
  return undefined;
}

function isLikelySubscription(merchant: string): boolean {
  const lower = merchant.toLowerCase();
  return SUBSCRIPTION_KEYWORDS.some((kw) => lower.includes(kw));
}

function cleanMerchant(raw: string): string {
  const cleaned = raw
    .replace(/\b(kapital\s*bank|birbank|abb|leobank|ubank|unibank|pasha\s*bank|paşa\s*bank|yelo\s*bank|rabitabank|apple\s*pay)\b[:\-\s]*/gi, " ")
    .replace(/\b(kart|card|karta|kartinizdan|kartınızdan|hesab|account)\b\s*[\*xX\d]*/gi, " ")
    .replace(/\b(odenis|ödəniş|purchase|payment|cixildi|çıxıldı|cixaris|çıxarış|xerc|xərc|pos|terminal|baku|baki|bakı|aze|az)\b/gi, " ")
    .replace(/\b(azn|usd|eur|manat)\b/gi, " ")
    .replace(/[₼$€]/g, " ")
    .replace(/\d{1,2}[./-]\d{1,2}[./-]\d{2,4}/g, " ")
    .replace(/\d{1,2}:\d{2}(:\d{2})?/g, " ")
    .replace(/[*#|()\[\],;:]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s.\-_/]+|[\s.\-_/]+$/g, "")
    .trim();

  if (!cleaned || cleaned.length < 2) return "Kart xərci";
  return cleaned.slice(0, 60);
}

function parseAmountValue(raw: string): number {
  const normalized = raw.replace(/\s/g, "").replace(",", ".");
  const val = parseFloat(normalized);
  return Number.isFinite(val) ? Number(Math.abs(val).toFixed(2)) : 0;
}

/**
 * Parses one or multiple Azerbaijani bank SMS / push notifications.
 * Supports Kapital Bank / Birbank, ABB, LeoBank, Unibank (UBank), Pasha Bank, Apple Pay.
 */
export function parseBankSmsAz(input: string): ParsedBankItem[] {
  const lines = input
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 6);

  const results: ParsedBankItem[] = [];

  lines.forEach((line, idx) => {
    const lower = line.toLowerCase();

    // Skip obvious incoming transfers / salary / top-ups unless explicitly negative
    if (
      (lower.includes("mədaxil") ||
        lower.includes("medaxil") ||
        lower.includes("daxil oldu") ||
        lower.includes("kocuruldu") ||
        lower.includes("köçürüldü") ||
        lower.includes("cashback") ||
        lower.includes("keşbek")) &&
      !line.includes("-")
    ) {
      return;
    }

    // Strip balance tail so we never mistake "Balans: 412.30 AZN" for the transaction amount
    const withoutBalance = line.replace(
      /(balans|qaliq|qalıq|balance|avail(?:able)?|mövcud)[\s:=-]*[\d\s.,]+\s*(azn|₼|usd|eur)?/gi,
      ""
    );

    // Try finding amount with explicit currency or leading minus first
    const currencyMatch =
      withoutBalance.match(/([-+]?\d+(?:[.,]\d{1,2})?)\s*(?:azn|₼|manat)/i) ||
      withoutBalance.match(/(?:azn|₼)\s*([-+]?\d+(?:[.,]\d{1,2})?)/i) ||
      withoutBalance.match(/-\s*(\d+(?:[.,]\d{1,2})?)/) ||
      withoutBalance.match(/\b(\d+[.,]\d{2})\b/);

    if (!currencyMatch) return;

    const amount = parseAmountValue(currencyMatch[1]);
    if (amount <= 0 || amount > 500000) return;

    const dateMatch = withoutBalance.match(
      /(\d{4}[-./]\d{1,2}[-./]\d{1,2}|\d{1,2}[./-]\d{1,2}[./-]\d{2,4})/
    );
    const date = normalizeAzDate(dateMatch?.[1]);

    // Remove the matched amount token before extracting merchant
    const merchantSource = withoutBalance.replace(currencyMatch[0], " ");
    const merchant = cleanMerchant(merchantSource);
    const category = detectCategoryAz(merchant) || "Digər";
    const bank = detectBankName(line);

    results.push({
      id: `sms-${Date.now()}-${idx}`,
      date,
      merchant,
      category,
      amount,
      bank,
      isLikelySubscription: isLikelySubscription(merchant),
      rawLine: line,
    });
  });

  return results;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const out: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  out.push(current.trim());
  return out;
}

/**
 * Enhanced statement parser for Birbank, ABB, LeoBank, Unibank CSV/TSV/TXT exports
 * as well as extracted text lines from PDF statements.
 */
export function parseBankStatementText(text: string): ParsedBankItem[] {
  const cleanText = text.replace(/^\uFEFF/, "").trim();
  if (!cleanText) return [];

  const lines = cleanText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  // Detect structured CSV / TSV
  const firstLine = lines[0];
  const delimiter = firstLine.includes("\t")
    ? "\t"
    : (firstLine.match(/;/g)?.length ?? 0) >= (firstLine.match(/,/g)?.length ?? 0) &&
      firstLine.includes(";")
    ? ";"
    : firstLine.includes(",")
    ? ","
    : null;

  const parsed: ParsedBankItem[] = [];

  if (delimiter && lines.length >= 2) {
    const headerCells = splitCsvLine(firstLine, delimiter).map((c) =>
      c.toLowerCase()
    );
    const hasHeader = headerCells.some(
      (h) =>
        h.includes("tarix") ||
        h.includes("date") ||
        h.includes("məbləğ") ||
        h.includes("mebleg") ||
        h.includes("amount") ||
        h.includes("təsvir") ||
        h.includes("açıqlama") ||
        h.includes("description") ||
        h.includes("merchant")
    );

    const dateIdx = headerCells.findIndex(
      (h) => h.includes("tarix") || h.includes("date")
    );
    const merchantIdx = headerCells.findIndex(
      (h) =>
        h.includes("açıqlama") ||
        h.includes("aciqlama") ||
        h.includes("təsvir") ||
        h.includes("tesvir") ||
        h.includes("merchant") ||
        h.includes("description") ||
        h.includes("təyinat") ||
        h.includes("mağaza")
    );
    const amountIdx = headerCells.findIndex(
      (h) =>
        h.includes("məbləğ") ||
        h.includes("mebleg") ||
        h.includes("amount") ||
        h.includes("xərc") ||
        h.includes("debit") ||
        h.includes("çıxış")
    );
    const catIdx = headerCells.findIndex(
      (h) => h.includes("kateqoriya") || h.includes("category")
    );

    const startRow = hasHeader ? 1 : 0;

    for (let i = startRow; i < lines.length; i += 1) {
      const cells = splitCsvLine(lines[i], delimiter);
      if (cells.length < 2) continue;

      const rawDate =
        dateIdx >= 0 && cells[dateIdx]
          ? cells[dateIdx]
          : cells.find((c) => /\d{1,4}[./-]\d{1,2}[./-]\d{2,4}/.test(c)) || "";

      const rawAmountCell =
        amountIdx >= 0 && cells[amountIdx]
          ? cells[amountIdx]
          : [...cells]
              .reverse()
              .find((c) => /^-?\d+(?:[.,]\d{1,2})?\s*(azn|₼)?$/i.test(c.replace(/\s/g, ""))) ||
            "";

      // If it explicitly has a leading "+" (income), skip
      if (rawAmountCell.trim().startsWith("+")) continue;

      const amountMatch = rawAmountCell.match(/-?\d+(?:[.,]\d{1,2})?/);
      if (!amountMatch) continue;
      const amount = parseAmountValue(amountMatch[0]);
      if (amount <= 0) continue;

      const rawMerchant =
        merchantIdx >= 0 && cells[merchantIdx]
          ? cells[merchantIdx]
          : cells.find(
              (c, idx) =>
                idx !== dateIdx &&
                idx !== amountIdx &&
                idx !== catIdx &&
                c.length >= 2 &&
                !/^-?\d+[.,]?\d*$/.test(c)
            ) || "Bank xərci";

      const merchant = rawMerchant.replace(/^"|"$/g, "").trim();
      const explicitCat = catIdx >= 0 ? cells[catIdx]?.trim() : "";
      const category =
        (explicitCat && explicitCat !== "Digər" ? explicitCat : null) ||
        detectCategoryAz(merchant) ||
        "Digər";

      parsed.push({
        id: `stmt-${Date.now()}-${i}`,
        date: normalizeAzDate(rawDate),
        merchant,
        category,
        amount,
        bank: detectBankName(cleanText),
        isLikelySubscription: isLikelySubscription(merchant),
        rawLine: lines[i],
      });
    }
  }

  // Fallback: line-by-line SMS / freeform / PDF text parsing
  if (parsed.length === 0) {
    return parseBankSmsAz(cleanText);
  }

  return parsed;
}

export function parsedItemsToTransactions(
  items: ParsedBankItem[]
): Transaction[] {
  return items.map((item, idx) => ({
    id: item.id || `auto-${Date.now()}-${idx}`,
    date: item.date,
    merchant: item.merchant,
    category: item.category,
    amount: item.amount,
  }));
}

export const SAMPLE_BANK_SMS_TEXT = `Kapital Bank: Kart *4821 -18.40 AZN BRAVO SUPERMARKET 12.12.2026 Balans: 612.10 AZN
ABB: 14.90 AZN odenis WOLT BAKU 11.12.2026. Qaliq: 245.50 AZN
LeoBank: -6.50 ₼ Coffee Moffie 11.12.2026
UBank: Kartinizdan 42.00 AZN cixildi (AZPETROL YDM) 10.12.2026
Apple Pay: -8.49 AZN SPOTIFY PREMIUM 10.12.2026`;
