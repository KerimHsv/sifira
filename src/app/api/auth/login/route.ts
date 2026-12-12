import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  verifyPassword,
} from "@/lib/auth";
import {
  checkRateLimit,
  getSessionCookieOptions,
  isSameOriginRequest,
} from "@/lib/security";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "İcazəsiz sorğu mənbəyi." }, { status: 403 });
  }

  const rl = checkRateLimit(req, "auth_login", 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `Çox sayda uğursuz giriş cəhdi. Zəhmət olmasa ${rl.retryAfterSec} saniyə sonra yenidən yoxlayın.`,
      },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const email = String(body.email || "")
      .trim()
      .toLowerCase()
      .slice(0, 150);
    const password = String(body.password || "").slice(0, 128);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json(
        { error: "Düzgün e-poçt ünvanı daxil edin." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "E-poçt ünvanı və ya şifrə yanlışdır." },
        { status: 401 }
      );
    }

    let user = {
      id: `local-${Buffer.from(email).toString("hex").slice(0, 10)}`,
      name: email.split("@")[0].replace(/[._-]/g, " "),
      email,
    };

    const prisma = getPrisma();
    if (prisma) {
      try {
        const found = await prisma.user.findUnique({ where: { email } });
        if (!found || !verifyPassword(password, found.passwordHash)) {
          return NextResponse.json(
            { error: "E-poçt ünvanı və ya şifrə yanlışdır." },
            { status: 401 }
          );
        }
        user = { id: found.id, name: found.name, email: found.email };
      } catch (dbErr) {
        console.error("Auth login DB error (fail-closed):", dbErr);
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
      { error: "Giriş zamanı xəta baş verdi." },
      { status: 500 }
    );
  }
}
