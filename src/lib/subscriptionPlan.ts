export type PlanTier = "free" | "trial" | "monthly" | "lifetime";

export interface PlanState {
  tier: PlanTier;
  trialStartedAt: string | null;
  activatedAt: string | null;
}

export const TRIAL_DAYS = 14;
export const MONTHLY_PRICE_AZN = 4.99;
export const LIFETIME_PRICE_AZN = 49.99;

export const FREE_MAX_DEBTS = 4;
export const FREE_MAX_SUBS = 5;
export const FREE_MAX_AI_PER_DAY = 3;

export interface EffectivePlanInfo {
  tier: PlanTier;
  isPro: boolean;
  isAdFree: boolean;
  canViewStats: boolean;
  trialDaysLeft: number;
  trialUsed: boolean;
  trialExpired: boolean;
  badgeLabel: string;
}

export const DEFAULT_PLAN_STATE: PlanState = {
  tier: "free",
  trialStartedAt: null,
  activatedAt: null,
};

export function getEffectivePlan(plan: PlanState): EffectivePlanInfo {
  const trialUsed = Boolean(plan.trialStartedAt);

  if (plan.tier === "lifetime") {
    return {
      tier: "lifetime",
      isPro: true,
      isAdFree: true,
      canViewStats: true,
      trialDaysLeft: 0,
      trialUsed,
      trialExpired: false,
      badgeLabel: "Ömürlük Pro",
    };
  }

  if (plan.tier === "monthly") {
    return {
      tier: "monthly",
      isPro: true,
      isAdFree: true,
      canViewStats: true,
      trialDaysLeft: 0,
      trialUsed,
      trialExpired: false,
      badgeLabel: "Premium · 4.99 ₼/ay",
    };
  }

  if (plan.tier === "trial" && plan.trialStartedAt) {
    const startedMs = new Date(plan.trialStartedAt).getTime();
    const elapsedDays = Number.isFinite(startedMs)
      ? (Date.now() - startedMs) / (1000 * 60 * 60 * 24)
      : TRIAL_DAYS + 1;
    const daysLeft = Math.ceil(TRIAL_DAYS - elapsedDays);

    if (daysLeft > 0) {
      return {
        tier: "trial",
        isPro: true,
        isAdFree: true,
        canViewStats: true,
        trialDaysLeft: daysLeft,
        trialUsed: true,
        trialExpired: false,
        badgeLabel: `Sınaq · ${daysLeft} gün qalıb`,
      };
    }

    return {
      tier: "free",
      isPro: false,
      isAdFree: false,
      canViewStats: false,
      trialDaysLeft: 0,
      trialUsed: true,
      trialExpired: true,
      badgeLabel: "Pulsuz plan",
    };
  }

  return {
    tier: "free",
    isPro: false,
    isAdFree: false,
    canViewStats: false,
    trialDaysLeft: 0,
    trialUsed,
    trialExpired: false,
    badgeLabel: "Pulsuz plan",
  };
}
