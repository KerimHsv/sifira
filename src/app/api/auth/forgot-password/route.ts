import { NextResponse } from "next/server";
import { checkRateLimit, isSameOriginRequest } from "@/lib/security";

/**
 * POST /api/auth/forgot-password
 * Rate-limited password recovery request endpoint (never leaks whether email exists).
 * Ready for Resend / SMTP integration via RESEND_API_KEY env var.
 */
export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "İcazəsiz sorğu mənbəyi." },
      { status: 403 }
    );
  }

  const rl = checkRateLimit(req, "auth_forgot", 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `Çox sayda sorğu. ${rl.retryAfterSec} saniyə sonra yenidən yoxlayın.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as { email?: string };
    const email = String(body.email || "")
      .trim()
      .toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json(
        { error: "Düzgün e-poçt ünvanı daxil edin." },
        { status: 400 }
      );
    }

    // Never reveal whether an email is registered (prevents account enumeration)
    return NextResponse.json({
      ok: true,
      message:
        "Əgər bu e-poçt ünvanı sistemdə mövcuddursa, bərpa təlimatı hazırlanacaq. Gmail ilə qeydiyyatdan keçmisinizsə, birbaşa 'Google (Gmail) ilə daxil ol' düyməsindən şifrəsiz girə bilərsiniz.",
    });
  } catch {
    return NextResponse.json(
      { error: "Sorğu emal olunarkən xəta baş verdi." },
      { status: 500 }
    );
  }
}
