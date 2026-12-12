import crypto from "crypto";
import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

function verifyEpointSignature(
  privateKey: string,
  dataBase64: string,
  receivedSig: string
): boolean {
  const expected = crypto
    .createHash("sha1")
    .update(`${privateKey}${dataBase64}${privateKey}`)
    .digest("base64");
  const a = Buffer.from(expected);
  const b = Buffer.from(receivedSig);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * POST /api/billing/webhook/epoint
 * Server-to-server callback from Epoint.az (`result_url`).
 * Verifies SHA1(private_key + data + private_key) before activating Pro plan in PostgreSQL.
 */
export async function POST(req: Request) {
  const privateKey = process.env.EPOINT_PRIVATE_KEY?.trim();
  if (!privateKey) {
    return NextResponse.json(
      { ok: false, error: "Epoint not configured" },
      { status: 503 }
    );
  }

  try {
    let data = "";
    let signature = "";

    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const json = (await req.json()) as { data?: string; signature?: string };
      data = String(json.data || "");
      signature = String(json.signature || "");
    } else {
      const text = await req.text();
      const params = new URLSearchParams(text);
      data = params.get("data") || "";
      signature = params.get("signature") || "";
    }

    if (!data || !signature || !verifyEpointSignature(privateKey, data, signature)) {
      return NextResponse.json(
        { ok: false, error: "Invalid Epoint signature" },
        { status: 401 }
      );
    }

    const decoded = JSON.parse(
      Buffer.from(data, "base64").toString("utf8")
    ) as {
      status?: string;
      order_id?: string;
      amount?: string | number;
    };

    if (decoded.status !== "success" || !decoded.order_id) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    // Parse order_id: sf_<plan>_<base64url(userId)>_<timestamp>
    const parts = decoded.order_id.split("_");
    if (parts.length < 4 || parts[0] !== "sf") {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const tier = parts[1] === "lifetime" ? "lifetime" : "monthly";
    const userId = Buffer.from(parts[2], "base64url").toString("utf8");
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
    console.error("Epoint webhook error:", err);
    return NextResponse.json(
      { ok: false, error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
