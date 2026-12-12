import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  parseSessionToken,
  verifyWebhookToken,
} from "@/lib/auth";
import { detectCategoryAz } from "@/lib/finance";
import { normalizeAzDate, parseBankSmsAz } from "@/lib/bankParser";
import { getPrisma } from "@/lib/prisma";
import {
  IncomingWebhookTx,
  drainWebhookTransactions,
  enqueueWebhookTransaction,
  peekWebhookTransactions,
} from "@/lib/webhookInbox";
import { checkRateLimit } from "@/lib/security";

async function resolveSessionUserId(): Promise<string> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const user = parseSessionToken(token);
  return user?.id || "guest";
}

function parseFlexibleAmount(raw: unknown): number {
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? Number(Math.abs(raw).toFixed(2)) : 0;
  }
  const str = String(raw || "")
    .replace(/[^\d.,-]/g, "")
    .replace(",", ".");
  const parsed = parseFloat(str);
  return Number.isFinite(parsed) ? Number(Math.abs(parsed).toFixed(2)) : 0;
}

/**
 * GET /api/webhook/transaction
 * Used by the open Sifira dashboard to pull newly arrived Apple Pay / Android webhook transactions.
 * Pass ?drain=1 to acknowledge and clear the queue.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const tokenParam = url.searchParams.get("token");
  const drain = url.searchParams.get("drain") === "1";

  const userId =
    verifyWebhookToken(tokenParam) || (await resolveSessionUserId());

  const items = drain
    ? drainWebhookTransactions(userId)
    : peekWebhookTransactions(userId);

  return NextResponse.json({
    ok: true,
    userId,
    count: items.length,
    items,
  });
}

/**
 * POST /api/webhook/transaction?token=sf_...
 * Called by iPhone Shortcuts (Apple Pay Automation), Android MacroDroid/Tasker,
 * or the Sifira in-app live simulator.
 *
 * Accepts either:
 *   { "merchant": "Bravo Supermarket", "amount": 14.5, "date"?: "2026-12-12", "source"?: "apple_pay" }
 * OR raw bank SMS / notification text:
 *   { "sms": "Kapital Bank: Kart *4821 -14.50 AZN BRAVO SUPERMARKET 12.12.2026" }
 */
export async function POST(req: Request) {
  const rl = checkRateLimit(req, "webhook_tx", 30, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "Çox sayda webhook sorğusu. Bir az sonra cəhd edin." },
      { status: 429 }
    );
  }

  try {
    const url = new URL(req.url);
    const authHeader = req.headers.get("authorization") || "";
    const bearer = authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : null;

    let body: Record<string, unknown> = {};
    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      body = (await req.json()) as Record<string, unknown>;
    } else {
      const textBody = await req.text();
      try {
        body = JSON.parse(textBody) as Record<string, unknown>;
      } catch {
        body = { sms: textBody };
      }
    }

    const token =
      url.searchParams.get("token") ||
      bearer ||
      (typeof body.token === "string" ? body.token : null);

    const userId = verifyWebhookToken(token);
    if (!userId) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Etibarsız və ya əksik webhook açarı (token). Sifira tətbiqindən şəxsi linkini kopyala.",
        },
        { status: 401 }
      );
    }

    const rawSms =
      typeof body.sms === "string"
        ? body.sms
        : typeof body.text === "string"
        ? body.text
        : "";

    const createdItems: IncomingWebhookTx[] = [];
    const sourceRaw = String(body.source || "").toLowerCase();
    const source: IncomingWebhookTx["source"] =
      sourceRaw === "android_sms"
        ? "android_sms"
        : sourceRaw === "webhook"
        ? "webhook"
        : "apple_pay";

    if (rawSms.trim()) {
      const parsedSms = parseBankSmsAz(rawSms);
      if (parsedSms.length === 0) {
        return NextResponse.json(
          {
            ok: false,
            error: "SMS mətnində xərc məbləği tapılmadı.",
          },
          { status: 422 }
        );
      }

      for (const item of parsedSms) {
        createdItems.push({
          id: `wh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          date: item.date,
          merchant: item.merchant,
          category: item.category,
          amount: item.amount,
          source: rawSms.toLowerCase().includes("apple pay")
            ? "apple_pay"
            : "android_sms",
          receivedAt: new Date().toISOString(),
        });
      }
    } else {
      const amount = parseFlexibleAmount(body.amount);
      const merchant = String(
        body.merchant || body.name || body.title || "Kart xərci"
      )
        .trim()
        .slice(0, 60);

      if (amount <= 0) {
        return NextResponse.json(
          {
            ok: false,
            error: "Məbləğ (amount) 0-dan böyük olmalıdır.",
          },
          { status: 422 }
        );
      }

      const category =
        typeof body.category === "string" && body.category.trim()
          ? body.category.trim()
          : detectCategoryAz(merchant) || "Digər";

      createdItems.push({
        id: `wh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: normalizeAzDate(
          typeof body.date === "string" ? body.date : undefined
        ),
        merchant: merchant || "Apple Pay xərci",
        category,
        amount,
        source,
        receivedAt: new Date().toISOString(),
      });
    }

    const prisma = getPrisma();
    for (const item of createdItems) {
      enqueueWebhookTransaction(userId, item);
      if (prisma) {
        try {
          await prisma.transaction.create({
            data: {
              id: `${userId}-${item.id}`,
              userId,
              date: item.date,
              merchant: item.merchant,
              category: item.category,
              amount: item.amount,
            },
          });
        } catch (err) {
          console.error("Webhook Prisma save failed (queued in memory):", err);
        }
      }
    }

    return NextResponse.json(
      {
        ok: true,
        savedCount: createdItems.length,
        transactions: createdItems,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Webhook POST error:", error);
    return NextResponse.json(
      { ok: false, error: "Sorğu emal olunarkən xəta baş verdi." },
      { status: 500 }
    );
  }
}
