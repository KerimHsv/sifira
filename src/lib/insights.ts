import { Debt, SavingsGoal, Subscription, Transaction } from "./types";
import { getSubscriptionMonthlyAZN } from "./finance";

const MONTHS_AZ = [
  "Yanvar",
  "Fevral",
  "Mart",
  "Aprel",
  "May",
  "İyun",
  "İyul",
  "Avqust",
  "Sentyabr",
  "Oktyabr",
  "Noyabr",
  "Dekabr",
];

export interface SafeToSpendResult {
  dailyAmount: number;
  remainingMonth: number;
  daysLeftInMonth: number;
  status: "safe" | "tight" | "danger";
}

export function calculateSafeToSpend(params: {
  monthlyIncome: number;
  debts: Debt[];
  subscriptions: Subscription[];
  transactions: Transaction[];
  extraMonthly: number;
}): SafeToSpendResult {
  const { monthlyIncome, debts, subscriptions, transactions, extraMonthly } =
    params;

  const monthlyDebtMin = debts.reduce((s, d) => s + d.minPayment, 0);
  const monthlySubs = subscriptions
    .filter((s) => s.status === "active")
    .reduce((s, sub) => s + getSubscriptionMonthlyAZN(sub), 0);
  const monthlySpent = transactions.reduce((s, t) => s + t.amount, 0);

  const remainingMonth = Number(
    (
      monthlyIncome -
      monthlyDebtMin -
      monthlySubs -
      monthlySpent -
      extraMonthly
    ).toFixed(2)
  );

  const now = new Date();
  const daysInMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0
  ).getDate();
  const daysLeftInMonth = Math.max(1, daysInMonth - now.getDate() + 1);
  const dailyAmount = Number(
    Math.max(0, remainingMonth / daysLeftInMonth).toFixed(2)
  );

  let status: SafeToSpendResult["status"] = "safe";
  if (remainingMonth <= 0) status = "danger";
  else if (dailyAmount < 15) status = "tight";

  return {
    dailyAmount,
    remainingMonth,
    daysLeftInMonth,
    status,
  };
}

export interface DebtFreeDateResult {
  formattedDate: string;
  daysRemaining: number;
  isDebtFree: boolean;
}

export function calculateDebtFreeDate(months: number): DebtFreeDateResult {
  if (months <= 0) {
    return {
      formattedDate: "Bu gün!",
      daysRemaining: 0,
      isDebtFree: true,
    };
  }
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + months, now.getDate());
  const diffDays = Math.max(
    1,
    Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  );
  const formattedDate = `${target.getDate()} ${MONTHS_AZ[target.getMonth()]} ${target.getFullYear()}`;
  return {
    formattedDate,
    daysRemaining: diffDays,
    isDebtFree: false,
  };
}

export interface HealthScoreResult {
  score: number; // 0-100
  tier: "Bürünc" | "Gümüş" | "Qızıl" | "Platin";
  color: string;
  tips: Array<{ text: string; boost: string }>;
}

export function calculateFinancialHealthScore(params: {
  monthlyIncome: number;
  cashAssets: number;
  debts: Debt[];
  subscriptions: Subscription[];
  goals: SavingsGoal[];
}): HealthScoreResult {
  const { monthlyIncome, cashAssets, debts, subscriptions, goals } = params;
  const income = Math.max(1, monthlyIncome);

  const monthlyDebtMin = debts.reduce((s, d) => s + d.minPayment, 0);
  const dti = monthlyDebtMin / income; // Debt-to-Income

  // 1. DTI Score (0-30)
  let dtiScore = 30;
  if (dti > 0.55) dtiScore = 8;
  else if (dti > 0.4) dtiScore = 16;
  else if (dti > 0.25) dtiScore = 24;

  // 2. Emergency Fund Score (0-25)
  const totalLiquid =
    cashAssets + goals.reduce((s, g) => s + g.currentAmount, 0);
  const monthsCovered = totalLiquid / Math.max(300, income * 0.7);
  const emergencyScore = Math.min(25, Math.round((monthsCovered / 3) * 25));

  // 3. Credit Utilization Score (0-25)
  const cardsWithLimit = debts.filter(
    (d) => d.creditLimit && d.creditLimit > 0
  );
  let utilScore = 22;
  let highUtilCard: Debt | null = null;
  if (cardsWithLimit.length > 0) {
    const avgUtil =
      cardsWithLimit.reduce(
        (s, d) => s + d.balance / Math.max(1, d.creditLimit || 1),
        0
      ) / cardsWithLimit.length;
    highUtilCard =
      cardsWithLimit.find(
        (d) => d.balance / Math.max(1, d.creditLimit || 1) >= 0.65
      ) || null;
    if (avgUtil <= 0.3) utilScore = 25;
    else if (avgUtil <= 0.5) utilScore = 19;
    else if (avgUtil <= 0.75) utilScore = 12;
    else utilScore = 6;
  }

  // 4. Subscription Discipline Score (0-20)
  const activeSubsMonthly = subscriptions
    .filter((s) => s.status === "active")
    .reduce((s, sub) => s + getSubscriptionMonthlyAZN(sub), 0);
  const subRatio = activeSubsMonthly / income;
  let subScore = 20;
  if (subRatio > 0.12) subScore = 8;
  else if (subRatio > 0.07) subScore = 13;
  else if (subRatio > 0.04) subScore = 17;

  const score = Math.max(
    10,
    Math.min(100, dtiScore + emergencyScore + utilScore + subScore)
  );

  let tier: HealthScoreResult["tier"] = "Bürünc";
  let color = "#fb7185"; // rose
  if (score >= 85) {
    tier = "Platin";
    color = "#34d399"; // emerald
  } else if (score >= 70) {
    tier = "Qızıl";
    color = "#fbbf24"; // amber
  } else if (score >= 50) {
    tier = "Gümüş";
    color = "#38bdf8"; // sky
  }

  const tips: Array<{ text: string; boost: string }> = [];
  if (highUtilCard) {
    tips.push({
      text: `"${highUtilCard.name}" kartını 50%-dən aşağı sal`,
      boost: "+8 bal",
    });
  }
  if (monthsCovered < 3) {
    tips.push({
      text: "Təcili fonda +500 ₼ əlavə et",
      boost: "+6 bal",
    });
  }
  if (activeSubsMonthly > 50) {
    tips.push({
      text: "1 istifadəsiz abunəliyi dayandır",
      boost: "+5 bal",
    });
  }
  if (tips.length === 0) {
    tips.push({
      text: "Əla gedirsən! Aylıq ödəniş nizamını qoru",
      boost: "Platin səviyyə",
    });
  }

  return { score, tier, color, tips: tips.slice(0, 2) };
}
