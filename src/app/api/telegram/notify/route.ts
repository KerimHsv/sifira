import { NextResponse } from "next/server";
import { checkRateLimit, isSameOriginRequest } from "@/lib/security";

const BOT_TOKEN_REGEX = /^\d{6,15}:[A-Za-z0-9_-]{25,60}$/;
const CHAT_ID_REGEX = /^-?\d{5,20}$/;

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { ok: false, error: "İcazəsiz sorğu mənbəyi." },
      { status: 403 }
    );
  }

  const rl = checkRateLimit(req, "telegram_notify", 5, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Çox sayda Telegram test sorğusu. ${rl.retryAfterSec} saniyə sonra yenidən yoxlayın.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      chatId?: string;
      botToken?: string;
      message?: string;
    };

    const chatId = String(body.chatId || "").trim();
    const message = String(body.message || "").trim().slice(0, 800);
    const botToken =
      String(body.botToken || "").trim() ||
      process.env.TELEGRAM_BOT_TOKEN ||
      "";

    if (!message) {
      return NextResponse.json(
        { ok: false, error: "Mesaj mətni boş ola bilməz." },
        { status: 400 }
      );
    }

    if (!botToken || !chatId) {
      return NextResponse.json({
        ok: true,
        dryRun: true,
        message:
          "Önizləmə uğurla hazırlandı! Real Telegram mesajı üçün @BotFather-dən pulsuz Bot Token və @userinfobot-dan Chat ID əlavə et.",
        preview: message,
      });
    }

    // Strict validation prevents SSRF / path injection on Telegram URL
    if (!BOT_TOKEN_REGEX.test(botToken) || !CHAT_ID_REGEX.test(chatId)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Bot Token və ya Chat ID formatı düzgün deyil. @BotFather və @userinfobot məlumatlarını yoxla.",
        },
        { status: 400 }
      );
    }

    const tgRes = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
        }),
      }
    );

    const tgData = await tgRes.json();
    if (!tgRes.ok || !tgData?.ok) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Telegram mesajı göndərilmədi. Bot Token və Chat ID-ni yoxla.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      dryRun: false,
      message: "Test xatırlatması birbaşa Telegram hesabına göndərildi!",
    });
  } catch (error) {
    console.error("Telegram notify error:", error);
    return NextResponse.json(
      { ok: false, error: "Telegram xidmətinə qoşulmaq mümkün olmadı." },
      { status: 500 }
    );
  }
}
