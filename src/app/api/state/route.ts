import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, parseSessionToken } from "@/lib/auth";
import { checkRateLimit, isSameOriginRequest } from "@/lib/security";

async function resolveUserId(): Promise<string> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const user = parseSessionToken(token);
  return user?.id || "guest";
}

export async function GET() {
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ dbConnected: false });
  }

  try {
    const userId = await resolveUserId();
    const [debts, transactions, settings, subscriptions, paymentHistory, goals] =
      await Promise.all([
        prisma.debt.findMany({
          where: { userId },
          orderBy: { createdAt: "desc" },
        }),
        prisma.transaction.findMany({
          where: { userId },
          orderBy: { date: "desc" },
        }),
        prisma.userSettings.findUnique({ where: { userId } }),
        prisma.subscription.findMany({
          where: { userId },
          orderBy: { nextBillingDate: "asc" },
        }),
        prisma.paymentRecord.findMany({
          where: { userId },
          orderBy: { createdAt: "desc" },
        }),
        prisma.savingsGoal.findMany({
          where: { userId },
          orderBy: { createdAt: "desc" },
        }),
      ]);

    return NextResponse.json({
      dbConnected: true,
      userId,
      debts,
      transactions,
      settings,
      subscriptions,
      paymentHistory,
      goals,
    });
  } catch (error) {
    console.error("PostgreSQL GET error:", error);
    return NextResponse.json({
      dbConnected: false,
      error: "PostgreSQL bağlantısı qurulmadı, lokal yaddaş aktivdir.",
    });
  }
}

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "İcazəsiz sorğu mənbəyi." }, { status: 403 });
  }
  const rl = checkRateLimit(req, "state_post", 90, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Çox sayda sorğu." }, { status: 429 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ dbConnected: false, saved: false });
  }

  try {
    const userId = await resolveUserId();
    const body = await req.json();
    const debts = Array.isArray(body.debts) ? body.debts.slice(0, 100) : null;
    const transactions = Array.isArray(body.transactions)
      ? body.transactions.slice(0, 1000)
      : null;
    const subscriptions = Array.isArray(body.subscriptions)
      ? body.subscriptions.slice(0, 100)
      : null;
    const paymentHistory = Array.isArray(body.paymentHistory)
      ? body.paymentHistory.slice(0, 1000)
      : null;
    const goals = Array.isArray(body.goals) ? body.goals.slice(0, 50) : null;
    const settings = body.settings;

    await prisma.$transaction(async (tx) => {
      if (Array.isArray(debts)) {
        await tx.debt.deleteMany({ where: { userId } });
        if (debts.length > 0) {
          await tx.debt.createMany({
            data: debts.map((d: Record<string, unknown>) => ({
              id: `${userId}-${String(d.id)}`,
              userId,
              name: String(d.name),
              bank: String(d.bank),
              type: String(d.type || "istehlak"),
              balance: Number(d.balance) || 0,
              apr: Number(d.apr) || 0,
              minPayment: Number(d.minPayment) || 0,
              dueDay: Number(d.dueDay) || 15,
              creditLimit: d.creditLimit ? Number(d.creditLimit) : null,
              promoEndDate: d.promoEndDate ? String(d.promoEndDate) : null,
            })),
          });
        }
      }

      if (Array.isArray(transactions)) {
        await tx.transaction.deleteMany({ where: { userId } });
        if (transactions.length > 0) {
          await tx.transaction.createMany({
            data: transactions.map((t: Record<string, unknown>) => ({
              id: `${userId}-${String(t.id)}`,
              userId,
              date: String(t.date),
              merchant: String(t.merchant),
              category: String(t.category || "Digər"),
              amount: Number(t.amount) || 0,
            })),
          });
        }
      }

      if (Array.isArray(subscriptions)) {
        await tx.subscription.deleteMany({ where: { userId } });
        if (subscriptions.length > 0) {
          await tx.subscription.createMany({
            data: subscriptions.map((s: Record<string, unknown>) => ({
              id: `${userId}-${String(s.id)}`,
              userId,
              name: String(s.name),
              planName: String(s.planName || "Standart"),
              category: String(s.category || "Digər"),
              price: Number(s.price) || 0,
              currency: String(s.currency || "AZN"),
              billingCycle: String(s.billingCycle || "monthly"),
              nextBillingDate: String(s.nextBillingDate || ""),
              status: String(s.status || "active"),
            })),
          });
        }
      }

      if (Array.isArray(paymentHistory)) {
        await tx.paymentRecord.deleteMany({ where: { userId } });
        if (paymentHistory.length > 0) {
          await tx.paymentRecord.createMany({
            data: paymentHistory.map((p: Record<string, unknown>) => ({
              id: `${userId}-${String(p.id)}`,
              userId,
              date: String(p.date),
              debtName: String(p.debtName),
              amount: Number(p.amount) || 0,
              source: String(p.source || "manual"),
            })),
          });
        }
      }

      if (Array.isArray(goals)) {
        await tx.savingsGoal.deleteMany({ where: { userId } });
        if (goals.length > 0) {
          await tx.savingsGoal.createMany({
            data: goals.map((g: Record<string, unknown>) => ({
              id: `${userId}-${String(g.id)}`,
              userId,
              name: String(g.name),
              targetAmount: Number(g.targetAmount) || 0,
              currentAmount: Number(g.currentAmount) || 0,
              deadline: g.deadline ? String(g.deadline) : null,
            })),
          });
        }
      }

      if (settings) {
        // SECURITY: Never trust client-supplied "monthly" or "lifetime" plan upgrades!
        // Paid tiers can ONLY be granted by verified server payment / redeem endpoints.
        const existingSettings = await tx.userSettings.findUnique({
          where: { userId },
        });
        const currentTier = existingSettings?.planTier || "free";
        const currentTrialStart = existingSettings?.trialStartedAt || null;
        const currentActivatedAt = existingSettings?.planActivatedAt || null;

        let safePlanTier = currentTier;
        let safeTrialStart = currentTrialStart;

        const requestedTier = String(settings.planTier || "free");
        if (currentTier !== "monthly" && currentTier !== "lifetime") {
          if (requestedTier === "trial" && !currentTrialStart) {
            // Allow one-time 3-day free trial, timestamped strictly by the server
            safePlanTier = "trial";
            safeTrialStart = new Date().toISOString();
          } else if (requestedTier === "free") {
            safePlanTier = "free";
          }
        }

        await tx.userSettings.upsert({
          where: { userId },
          create: {
            userId,
            roundUpStep: Number(settings.roundUpStep) || 5,
            payoffThreshold: Number(settings.payoffThreshold) || 20,
            strategy: String(settings.strategy || "avalanche"),
            extraMonthly: Number(settings.extraMonthly) || 0,
            monthlyIncome: Number(settings.monthlyIncome) || 1850,
            cashAssets: Number(settings.cashAssets) || 2400,
            planTier: safePlanTier,
            trialStartedAt: safeTrialStart,
            planActivatedAt: currentActivatedAt,
          },
          update: {
            roundUpStep: Number(settings.roundUpStep) || 5,
            payoffThreshold: Number(settings.payoffThreshold) || 20,
            strategy: String(settings.strategy || "avalanche"),
            extraMonthly: Number(settings.extraMonthly) || 0,
            monthlyIncome: Number(settings.monthlyIncome) || 1850,
            cashAssets: Number(settings.cashAssets) || 2400,
            planTier: safePlanTier,
            trialStartedAt: safeTrialStart,
            planActivatedAt: currentActivatedAt,
          },
        });
      }
    });

    return NextResponse.json({ dbConnected: true, saved: true, userId });
  } catch (error) {
    console.error("PostgreSQL POST error:", error);
    return NextResponse.json(
      { dbConnected: false, saved: false },
      { status: 200 }
    );
  }
}
