import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

/**
 * POST /api/billing/webhook/payriff
 * Server-to-server callback from Payriff (`callbackUrl`).
 * Independently verifies the order status via Payriff v2 `getOrderInformation`
 * using the server-side `PAYRIFF_SECRET_KEY` so spoofed callbacks cannot unlock Pro.
 */
export async function POST(req: Request) {
  const merchant = process.env.PAYRIFF_MERCHANT_ID?.trim();
  const secretKey = process.env.PAYRIFF_SECRET_KEY?.trim();

  if (!merchant || !secretKey) {
    return NextResponse.json(
      { ok: false, error: "Payriff not configured" },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      payload?: {
        orderId?: string;
        sessionId?: string;
        paymentStatus?: string;
        description?: string;
      };
      orderId?: string;
      sessionId?: string;
    };

    const orderId = String(body.payload?.orderId || body.orderId || "").trim();
    const sessionId = String(
      body.payload?.sessionId || body.sessionId || ""
    ).trim();

    if (!orderId || !sessionId) {
      return NextResponse.json(
        { ok: false, error: "Missing orderId or sessionId" },
        { status: 400 }
      );
    }

    // Independently verify payment status directly with Payriff API
    const verifyRes = await fetch(
      "https://api.payriff.com/api/v2/getOrderInformation",
      {
        method: "POST",
        headers: {
          Authorization: secretKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          merchant,
          body: {
            orderId,
            sessionId,
            language: "AZ",
          },
        }),
      }
    );

    const verifyData = (await verifyRes.json()) as {
      code?: string;
      payload?: {
        orderStatus?: string;
        description?: string;
      };
    };

    if (
      !verifyRes.ok ||
      verifyData.code !== "00000" ||
      verifyData.payload?.orderStatus !== "APPROVED"
    ) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const desc = String(
      verifyData.payload?.description || body.payload?.description || ""
    );
    const match = desc.match(/\[(sf_(monthly|lifetime)_([A-Za-z0-9_-]+)_\d+)\]/);
    if (!match) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const tier = match[2] === "lifetime" ? "lifetime" : "monthly";
    const userId = Buffer.from(match[3], "base64url").toString("utf8");
    const now = new Date().toISOString();

    const prisma = getPrisma();
    if (prisma && userId) {
      await prisma.userSettings.upsert({
        where: { userId },
        create: {
          userId,
          planTier: tier,
          planActivatedAt: now,
        },
        update: {
          planTier: tier,
          planActivatedAt: now,
        },
      });
    }

    return NextResponse.json({ ok: true, activated: tier });
  } catch (err) {
    console.error("Payriff webhook error:", err);
    return NextResponse.json(
      { ok: false, error: "Payriff webhook failed" },
      { status: 500 }
    );
  }
}
