import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  hashPassword,
  parseSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { validatePassword } from "@/lib/passwordRules";
import {
  checkRateLimit,
  getSessionCookieOptions,
  isSameOriginRequest,
} from "@/lib/security";

export async function PATCH(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "İcazəsiz sorğu mənbəyi." }, { status: 403 });
  }

  const rl = checkRateLimit(req, "auth_profile", 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Çox sayda sorğu. Bir az sonra yenidən yoxlayın." },
      { status: 429 }
    );
  }

  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE_NAME)?.value;
    const currentUser = parseSessionToken(token);

    if (!currentUser) {
      return NextResponse.json(
        { error: "Əvvəlcə hesabına daxil ol." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const name = String(body.name || currentUser.name).trim().slice(0, 80);
    const email = String(body.email || currentUser.email)
      .trim()
      .toLowerCase()
      .slice(0, 150);
    const currentPassword = String(body.currentPassword || "").slice(0, 128);
    const newPassword = String(body.newPassword || "").slice(0, 128);

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Ad ən azı 2 simvol olmalıdır." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json(
        { error: "Düzgün e-poçt ünvanı daxil edin." },
        { status: 400 }
      );
    }
    if (newPassword) {
      const passCheck = validatePassword(newPassword);
      if (!passCheck.valid) {
        return NextResponse.json(
          {
            error:
              passCheck.firstError ||
              "Yeni şifrə ən azı 8 simvol, böyük hərf, kiçik hərf, rəqəm və xüsusi simvol olmalıdır.",
          },
          { status: 400 }
        );
      }
    }

    const prisma = getPrisma();
    if (prisma) {
      try {
        const dbUser = await prisma.user.findUnique({
          where: { id: currentUser.id },
        });
        if (!dbUser) {
          return NextResponse.json(
            { error: "Hesab tapılmadı." },
            { status: 404 }
          );
        }

        const emailChanged = email !== dbUser.email;
        if (newPassword || emailChanged) {
          if (!verifyPassword(currentPassword, dbUser.passwordHash)) {
            return NextResponse.json(
              {
                error:
                  "E-poçt və ya şifrəni dəyişmək üçün hazırkı şifrəni düzgün daxil et.",
              },
              { status: 400 }
            );
          }
        }

        if (emailChanged) {
          const conflict = await prisma.user.findUnique({ where: { email } });
          if (conflict && conflict.id !== dbUser.id) {
            return NextResponse.json(
              { error: "Bu e-poçt ünvanı başqa hesabda istifadə olunur." },
              { status: 409 }
            );
          }
        }

        await prisma.user.update({
          where: { id: currentUser.id },
          data: {
            name,
            email,
            ...(newPassword ? { passwordHash: hashPassword(newPassword) } : {}),
          },
        });
      } catch (dbErr) {
        console.error("Profile DB update error (fail-closed):", dbErr);
        return NextResponse.json(
          { error: "Verilənlər bazası xətası baş verdi." },
          { status: 503 }
        );
      }
    }

    const updatedUser = { id: currentUser.id, name, email };
    const newToken = createSessionToken(updatedUser);
    const res = NextResponse.json({ ok: true, user: updatedUser });
    res.cookies.set(SESSION_COOKIE_NAME, newToken, getSessionCookieOptions());
    return res;
  } catch {
    return NextResponse.json(
      { error: "Profil yenilənərkən xəta baş verdi." },
      { status: 500 }
    );
  }
}
