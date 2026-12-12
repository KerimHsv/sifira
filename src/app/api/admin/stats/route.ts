import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, parseSessionToken } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

const DEFAULT_ADMIN_EMAIL = "kerimhsvv@gmail.com";

export async function GET() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const user = parseSessionToken(token);

  const adminEmail = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL)
    .trim()
    .toLowerCase();

  if (!user || user.email.trim().toLowerCase() !== adminEmail) {
    return NextResponse.json(
      { error: "Bu bölmə yalnız layihə sahibinə açıqdır." },
      { status: 403 }
    );
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json(
      { error: "Verilənlər bazası qoşulu deyil." },
      { status: 503 }
    );
  }

  try {
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      usersLast24h,
      usersLast7d,
      totalDebts,
      totalTransactions,
      totalSubscriptions,
      totalGoals,
      allSettings,
      recentUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { createdAt: { gte: last24h } } }),
      prisma.user.count({ where: { createdAt: { gte: last7d } } }),
      prisma.debt.count(),
      prisma.transaction.count(),
      prisma.subscription.count(),
      prisma.savingsGoal.count(),
      prisma.userSettings.findMany({
        select: { userId: true, planTier: true },
      }),
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 25,
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      }),
    ]);

    const settingsMap = new Map(allSettings.map((s) => [s.userId, s.planTier]));
    const planCounts = {
      free: 0,
      trial: 0,
      monthly: 0,
      lifetime: 0,
    };
    for (const s of allSettings) {
      if (s.planTier === "trial") planCounts.trial += 1;
      else if (s.planTier === "monthly") planCounts.monthly += 1;
      else if (s.planTier === "lifetime") planCounts.lifetime += 1;
      else planCounts.free += 1;
    }

    const recentIds = recentUsers.map((u) => u.id);
    const [debtGroups, txGroups] = await Promise.all([
      prisma.debt.groupBy({
        by: ["userId"],
        where: { userId: { in: recentIds } },
        _count: { _all: true },
      }),
      prisma.transaction.groupBy({
        by: ["userId"],
        where: { userId: { in: recentIds } },
        _count: { _all: true },
      }),
    ]);

    const debtCountMap = new Map(debtGroups.map((g) => [g.userId, g._count._all]));
    const txCountMap = new Map(txGroups.map((g) => [g.userId, g._count._all]));

    return NextResponse.json({
      generatedAt: now.toISOString(),
      totals: {
        users: totalUsers,
        usersLast24h,
        usersLast7d,
        debts: totalDebts,
        transactions: totalTransactions,
        subscriptions: totalSubscriptions,
        goals: totalGoals,
      },
      plans: planCounts,
      recentUsers: recentUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        createdAt: u.createdAt.toISOString(),
        planTier: settingsMap.get(u.id) || "free",
        debtCount: debtCountMap.get(u.id) || 0,
        txCount: txCountMap.get(u.id) || 0,
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "Statistika oxunarkən xəta baş verdi." },
      { status: 500 }
    );
  }
}
