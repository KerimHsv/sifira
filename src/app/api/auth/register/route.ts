import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  hashPassword,
} from "@/lib/auth";
import { validatePassword } from "@/lib/passwordRules";
import {
  checkRateLimit,
  getSessionCookieOptions,
  isSameOriginRequest,
} from "@/lib/security";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "İcazəsiz sorğu mənbəyi." }, { status: 403 });
  }

  const rl = checkRateLimit(req, "auth_register", 6, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `Çox sayda qeydiyyat cəhdi. Zəhmət olmasa ${rl.retryAfterSec} saniyə sonra yenidən yoxlayın.`,
      },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim().slice(0, 80);
    const email = String(body.email || "")
      .trim()
      .toLowerCase()
      .slice(0, 150);
    const password = String(body.password || "").slice(0, 128);

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Zəhmət olmasa adınızı daxil edin." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json(
        { error: "Düzgün e-poçt ünvanı daxil edin." },
        { status: 400 }
      );
    }

    const passCheck = validatePassword(password);
    if (!passCheck.valid) {
      return NextResponse.json(
        {
          error:
            passCheck.firstError ||
            "Şifrə ən azı 8 simvol, böyük hərf, kiçik hərf, rəqəm və xüsusi simvol olmalıdır.",
        },
        { status: 400 }
      );
    }

    let user = { id: `local-${Date.now()}`, name, email };
    const prisma = getPrisma();

    if (prisma) {
      try {
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
          return NextResponse.json(
            { error: "Bu e-poçt ünvanı ilə artıq hesab mövcuddur." },
            { status: 409 }
          );
        }
        const created = await prisma.user.create({
          data: {
            name,
            email,
            passwordHash: hashPassword(password),
          },
        });
        user = { id: created.id, name: created.name, email: created.email };
      } catch (dbErr) {
        console.error("Auth register DB error (fail-closed):", dbErr);
        return NextResponse.json(
          { error: "Verilənlər bazası ilə əlaqə xətası. Bir az sonra yenidən yoxlayın." },
          { status: 503 }
        );
      }
    }

    const token = createSessionToken(user);
    const res = NextResponse.json({ ok: true, user });
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return res;
  } catch {
    return NextResponse.json(
      { error: "Qeydiyyat zamanı xəta baş verdi." },
      { status: 500 }
    );
  }
}
