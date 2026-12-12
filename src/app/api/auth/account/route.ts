import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, parseSessionToken } from "@/lib/auth";
import { checkRateLimit, isSameOriginRequest } from "@/lib/security";

/**
 * DELETE /api/auth/account
 * Irrevocably destroys all personal & financial data of the authenticated user
 * pursuant to Article 2.1.17 & 9.4 of the Law on Personal Data of Azerbaijan (No. 998-IIIQ).
 */
export async function DELETE(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "İcazəsiz sorğu mənbəyi." },
      { status: 403 }
    );
  }

  const rl = checkRateLimit(req, "auth_delete_account", 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Çox sayda sorğu. Bir az sonra cəhd edin." },
      { status: 429 }
    );
  }

  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const user = parseSessionToken(token);

  if (!user) {
    return NextResponse.json(
      { error: "Hesabı silmək üçün əvvəlcə daxil olmalısınız." },
      { status: 401 }
    );
  }

  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.$transaction([
        prisma.debt.deleteMany({ where: { userId: user.id } }),
        prisma.transaction.deleteMany({ where: { userId: user.id } }),
        prisma.subscription.deleteMany({ where: { userId: user.id } }),
        prisma.paymentRecord.deleteMany({ where: { userId: user.id } }),
        prisma.savingsGoal.deleteMany({ where: { userId: user.id } }),
        prisma.userSettings.deleteMany({ where: { userId: user.id } }),
        prisma.user.deleteMany({ where: { id: user.id } }),
      ]);
    } catch (dbErr) {
      console.error("Account deletion DB error:", dbErr);
      return NextResponse.json(
        { error: "Məlumatlar silinərkən baza xətası baş verdi." },
        { status: 503 }
      );
    }
  }

  const res = NextResponse.json({
    ok: true,
    message: "Hesabınız və bütün fərdi məlumatlarınız bərpa olunmaz şəkildə silindi.",
  });
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}
