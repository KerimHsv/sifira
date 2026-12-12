import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, parseSessionToken } from "@/lib/auth";
import { checkRateLimit, isSameOriginRequest } from "@/lib/security";

/**
 * POST /api/billing/redeem
 * Server-verified activation code redemption (e.g. for early-bird bank transfer / founder vouchers)
 * until live Epoint / Payriff card checkout is connected.
 * Configure valid codes via env var: SIFIRA_REDEEM_CODES="CODE1:monthly,CODE2:lifetime"
 */
export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "İcazəsiz sorğu mənbəyi." },
      { status: 403 }
    );
  }

  const rl = checkRateLimit(req, "billing_redeem", 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Çox sayda cəhd. Bir az sonra yenidən yoxlayın." },
      { status: 429 }
    );
  }

  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const user = parseSessionToken(token);
  if (!user) {
    return NextResponse.json(
      { error: "Aktivasiya kodu işlətmək üçün əvvəlcə hesabına daxil ol." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as { code?: string };
    const code = String(body.code || "")
      .trim()
      .toUpperCase();

    if (!code || code.length < 6) {
      return NextResponse.json(
        { error: "Aktivasiya kodu yanlışdır." },
        { status: 400 }
      );
    }

    const configured = String(process.env.SIFIRA_REDEEM_CODES || "")
      .split(",")
      .map((pair) => pair.trim())
      .filter(Boolean);

    let matchedTier: "monthly" | "lifetime" | null = null;
    for (const entry of configured) {
      const [k, tier] = entry.split(":").map((x) => x.trim());
      if (
        k &&
        k.toUpperCase() === code &&
        (tier === "monthly" || tier === "lifetime")
      ) {
        matchedTier = tier;
        break;
      }
    }

    if (!matchedTier) {
      return NextResponse.json(
        { error: "Bu aktivasiya kodu etibarsızdır və ya müddəti bitib." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const prisma = getPrisma();
    if (prisma) {
      await prisma.userSettings.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          planTier: matchedTier,
          planActivatedAt: now,
        },
        update: {
          planTier: matchedTier,
          planActivatedAt: now,
        },
      });
    }

    return NextResponse.json({
      ok: true,
      tier: matchedTier,
      activatedAt: now,
    });
  } catch {
    return NextResponse.json(
      { error: "Aktivasiya zamanı xəta baş verdi." },
      { status: 500 }
    );
  }
}
