"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CreditCard,
  Crown,
  Database,
  LayoutDashboard,
  LogOut,
  PiggyBank,
  Repeat,
  RotateCcw,
  Settings,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  CategoryBudget,
  Debt,
  PaymentRecord,
  PayoffStrategy,
  SavingsGoal,
  Subscription,
  Transaction,
} from "@/lib/types";
import {
  INITIAL_BUDGETS,
  INITIAL_DEBTS,
  INITIAL_TRANSACTIONS,
  getInitialGoals,
  getInitialPaymentHistory,
  getInitialSubscriptions,
} from "@/lib/sampleData";
import {
  calculateTotalRoundUps,
  comparePayoffPlans,
  formatAZN,
  getDaysUntilRenewal,
  getSubscriptionMonthlyAZN,
} from "@/lib/finance";
import OverviewTab from "@/components/OverviewTab";
import DebtsTab from "@/components/DebtsTab";
import CalendarTab from "@/components/CalendarTab";
import SubscriptionsTab from "@/components/SubscriptionsTab";
import BudgetGoalsTab from "@/components/BudgetGoalsTab";
import RoundUpTab from "@/components/RoundUpTab";
import AutoConnectTab from "@/components/AutoConnectTab";
import FloatingAiWidget from "@/components/FloatingAiWidget";
import SettingsModal from "@/components/SettingsModal";
import PaydayModal from "@/components/PaydayModal";
import ShareCardModal from "@/components/ShareCardModal";
import PricingModal from "@/components/PricingModal";
import WhatIfModal from "@/components/WhatIfModal";
import PwaInstallBanner from "@/components/PwaInstallBanner";
import QuickExpenseFab from "@/components/QuickExpenseFab";
import OnboardingWizard from "@/components/OnboardingWizard";
import ProductTrailerModal from "@/components/ProductTrailerModal";
import {
  DEFAULT_PLAN_STATE,
  LIFETIME_PRICE_AZN,
  MONTHLY_PRICE_AZN,
  PlanState,
  PlanTier,
  TRIAL_DAYS,
  getEffectivePlan,
} from "@/lib/subscriptionPlan";
import {
  calculateDebtFreeDate,
  calculateFinancialHealthScore,
  calculateSafeToSpend,
} from "@/lib/insights";

type TabId = "overview" | "debts" | "calendar" | "subscriptions" | "budget";
type BudgetSubTab = "plan" | "roundups" | "auto";

interface SessionUser {
  id: string;
  name: string;
  email: string;
}

const STORAGE_KEY = "sifira_mvp_state_v3";

const TAB_META: Record<
  TabId,
  { eyebrow: string; title: string; accent: string; icon: string }
> = {
  overview: {
    eyebrow: "ƏSAS EKRAN",
    title: "Borcunu",
    accent: "sıfıra endir",
    icon: "/icons/3d/target.png",
  },
  debts: {
    eyebrow: "KREDİT VƏ TAKSİTLƏRİN",
    title: "Bütün borcların",
    accent: "bir yerdə",
    icon: "/icons/3d/card.png",
  },
  calendar: {
    eyebrow: "AYLIQ ÖDƏNİŞ TƏQVİMİ",
    title: "Heç bir ödənişi",
    accent: "unutma",
    icon: "/icons/3d/calendar.png",
  },
  subscriptions: {
    eyebrow: "KOMMUNAL VƏ ABUNƏLİKLƏRİN",
    title: "Kommunal və planlarını",
    accent: "nəzarətdə saxla",
    icon: "/icons/3d/bell.png",
  },
  budget: {
    eyebrow: "BÜDCƏ, HƏDƏFLƏR VƏ XIRDA YIĞIM",
    title: "Pulunun hara getdiyini",
    accent: "nəzarətdə saxla",
    icon: "/icons/3d/coin.png",
  },
};

export default function AppDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [budgetSubTab, setBudgetSubTab] = useState<BudgetSubTab>("plan");

  const [debts, setDebts] = useState<Debt[]>(INITIAL_DEBTS);
  const [transactions, setTransactions] =
    useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() =>
    getInitialSubscriptions()
  );
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>(() =>
    getInitialPaymentHistory()
  );
  const [paidCalendarIds, setPaidCalendarIds] = useState<string[]>([]);
  const [budgets, setBudgets] = useState<CategoryBudget[]>(INITIAL_BUDGETS);
  const [goals, setGoals] = useState<SavingsGoal[]>(() => getInitialGoals());
  const [monthlyIncome, setMonthlyIncome] = useState<number>(1850);
  const [cashAssets, setCashAssets] = useState<number>(2400);

  const [roundUpStep, setRoundUpStep] = useState<number>(5);
  const [payoffThreshold, setPayoffThreshold] = useState<number>(20);
  const [strategy, setStrategy] = useState<PayoffStrategy>("avalanche");
  const [extraMonthly, setExtraMonthly] = useState<number>(50);
  const [cashbackMonthly, setCashbackMonthly] = useState<number>(35);
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(false);
  const [trailerOpen, setTrailerOpen] = useState<boolean>(false);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [dbConnected, setDbConnected] = useState<boolean>(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [paydayOpen, setPaydayOpen] = useState<boolean>(false);
  const [shareOpen, setShareOpen] = useState<boolean>(false);
  const [pricingOpen, setPricingOpen] = useState<boolean>(false);
  const [whatIfOpen, setWhatIfOpen] = useState<boolean>(false);
  const [planState, setPlanState] = useState<PlanState>(DEFAULT_PLAN_STATE);
  const [completedChallengeIds, setCompletedChallengeIds] = useState<string[]>([
    "ch-coffee",
  ]);
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [lastPayoffNotice, setLastPayoffNotice] = useState<string | null>(null);

  const storageKey = `${STORAGE_KEY}_${user?.id || "guest"}`;

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {})
      .finally(() => setAuthLoaded(true));
  }, []);

  useEffect(() => {
    if (!authLoaded) return;
    async function loadInitial() {
      try {
        const res = await fetch("/api/state");
        if (res.ok) {
          const data = await res.json();
          if (data.dbConnected) {
            setDbConnected(true);
            if (Array.isArray(data.debts) && data.debts.length > 0) {
              setDebts(data.debts);
              setIsDemoMode(false);
            }
            if (
              Array.isArray(data.transactions) &&
              data.transactions.length > 0
            ) {
              setTransactions(data.transactions);
            }
            if (
              Array.isArray(data.subscriptions) &&
              data.subscriptions.length > 0
            ) {
              setSubscriptions(data.subscriptions);
            }
            if (
              Array.isArray(data.paymentHistory) &&
              data.paymentHistory.length > 0
            ) {
              setPaymentHistory(data.paymentHistory);
            }
            if (Array.isArray(data.goals) && data.goals.length > 0) {
              setGoals(data.goals);
            }
            if (data.settings) {
              setRoundUpStep(data.settings.roundUpStep ?? 5);
              setPayoffThreshold(data.settings.payoffThreshold ?? 20);
              setStrategy(
                data.settings.strategy === "snowball" ? "snowball" : "avalanche"
              );
              setExtraMonthly(data.settings.extraMonthly ?? 50);
              setMonthlyIncome(data.settings.monthlyIncome ?? 1850);
              setCashAssets(data.settings.cashAssets ?? 2400);
              if (data.settings.planTier) {
                setPlanState({
                  tier: data.settings.planTier as PlanTier,
                  trialStartedAt: data.settings.trialStartedAt || null,
                  activatedAt: data.settings.planActivatedAt || null,
                });
              }
            }
            setHydrated(true);
            return;
          }
        }
      } catch {
        // Fallback to localStorage
      }

      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.debts)) setDebts(parsed.debts);
          if (Array.isArray(parsed.transactions))
            setTransactions(parsed.transactions);
          if (Array.isArray(parsed.subscriptions))
            setSubscriptions(parsed.subscriptions);
          if (Array.isArray(parsed.paymentHistory))
            setPaymentHistory(parsed.paymentHistory);
          if (Array.isArray(parsed.paidCalendarIds))
            setPaidCalendarIds(parsed.paidCalendarIds);
          if (Array.isArray(parsed.budgets)) setBudgets(parsed.budgets);
          if (Array.isArray(parsed.goals)) setGoals(parsed.goals);
          if (Array.isArray(parsed.completedChallengeIds))
            setCompletedChallengeIds(parsed.completedChallengeIds);
          if (typeof parsed.monthlyIncome === "number")
            setMonthlyIncome(parsed.monthlyIncome);
          if (typeof parsed.cashAssets === "number")
            setCashAssets(parsed.cashAssets);
          if (typeof parsed.roundUpStep === "number")
            setRoundUpStep(parsed.roundUpStep);
          if (typeof parsed.payoffThreshold === "number")
            setPayoffThreshold(parsed.payoffThreshold);
          if (parsed.strategy === "snowball" || parsed.strategy === "avalanche")
            setStrategy(parsed.strategy);
          if (typeof parsed.extraMonthly === "number")
            setExtraMonthly(parsed.extraMonthly);
          if (typeof parsed.cashbackMonthly === "number")
            setCashbackMonthly(parsed.cashbackMonthly);
          if (typeof parsed.isDemoMode === "boolean")
            setIsDemoMode(parsed.isDemoMode);
          if (parsed.planState && typeof parsed.planState.tier === "string") {
            setPlanState(parsed.planState as PlanState);
          }
        }
      } catch {
        // Ignore corrupt storage
      }
      setHydrated(true);
    }

    loadInitial();
  }, [authLoaded, storageKey]);

  // Show 30-second onboarding wizard once for new visitors in demo mode
  useEffect(() => {
    if (!hydrated || !isDemoMode) return;
    try {
      if (!localStorage.getItem("sifira_onboarded_v1")) {
        setOnboardingOpen(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, [hydrated, isDemoMode]);

  // Live poll for incoming Apple Pay / Android MacroDroid webhook transactions
  useEffect(() => {
    if (!hydrated) return;

    const pullIncoming = async () => {
      if (typeof document !== "undefined" && document.hidden) return;
      try {
        const res = await fetch("/api/webhook/transaction?drain=1");
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.items) && data.items.length > 0) {
          const incoming: Transaction[] = data.items.map((t: Transaction) => ({
            id: t.id,
            date: t.date,
            merchant: t.merchant,
            category: t.category,
            amount: t.amount,
          }));
          setTransactions((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            const fresh = incoming.filter((i) => !existingIds.has(i.id));
            return fresh.length > 0 ? [...fresh, ...prev] : prev;
          });
          setIsDemoMode(false);
          const first = incoming[0];
          setLastPayoffNotice(
            incoming.length === 1
              ? `Avto-Kart: "${first.merchant}" (${formatAZN(first.amount)}) avtomatik əlavə edildi!`
              : `Avto-Kart: ${incoming.length} yeni kart əməliyyatı avtomatik əlavə edildi!`
          );
          setTimeout(() => setLastPayoffNotice(null), 6000);
        }
      } catch {
        // Ignore transient network errors
      }
    };

    const interval = setInterval(pullIncoming, 12000);
    window.addEventListener("focus", pullIncoming);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", pullIncoming);
    };
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;

    const payload = {
      debts,
      transactions,
      subscriptions,
      paymentHistory,
      paidCalendarIds,
      budgets,
      goals,
      completedChallengeIds,
      monthlyIncome,
      cashAssets,
      roundUpStep,
      payoffThreshold,
      strategy,
      extraMonthly,
      cashbackMonthly,
      isDemoMode,
      planState,
    };

    try {
      localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore quota
    }

    if (dbConnected) {
      fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          debts,
          transactions,
          subscriptions,
          paymentHistory,
          goals,
          settings: {
            roundUpStep,
            payoffThreshold,
            strategy,
            extraMonthly,
            monthlyIncome,
            cashAssets,
            planTier: planState.tier,
            trialStartedAt: planState.trialStartedAt,
            planActivatedAt: planState.activatedAt,
          },
        }),
      }).catch(() => {});
    }
  }, [
    debts,
    transactions,
    subscriptions,
    paymentHistory,
    paidCalendarIds,
    budgets,
    goals,
    completedChallengeIds,
    monthlyIncome,
    cashAssets,
    roundUpStep,
    payoffThreshold,
    strategy,
    extraMonthly,
    cashbackMonthly,
    isDemoMode,
    planState,
    dbConnected,
    hydrated,
    storageKey,
  ]);

  const roundUpTotal = useMemo(
    () => calculateTotalRoundUps(transactions, roundUpStep),
    [transactions, roundUpStep]
  );

  const redirectedSubsMonthly = useMemo(
    () =>
      Number(
        subscriptions
          .filter((s) => s.status === "redirected_to_debt")
          .reduce((sum, s) => sum + getSubscriptionMonthlyAZN(s), 0)
          .toFixed(2)
      ),
    [subscriptions]
  );

  const upcomingSubsCount = useMemo(
    () =>
      subscriptions.filter(
        (s) =>
          s.status === "active" && getDaysUntilRenewal(s.nextBillingDate) <= 5
      ).length,
    [subscriptions]
  );

  const totalDebt = useMemo(
    () => debts.reduce((s, d) => s + d.balance, 0),
    [debts]
  );

  const comparison = useMemo(
    () =>
      comparePayoffPlans(
        debts,
        extraMonthly + cashbackMonthly + roundUpTotal + redirectedSubsMonthly,
        strategy
      ),
    [
      debts,
      extraMonthly,
      cashbackMonthly,
      roundUpTotal,
      redirectedSubsMonthly,
      strategy,
    ]
  );

  const safeToSpend = useMemo(
    () =>
      calculateSafeToSpend({
        monthlyIncome,
        debts,
        subscriptions,
        transactions,
        extraMonthly,
      }),
    [monthlyIncome, debts, subscriptions, transactions, extraMonthly]
  );

  const debtFreeDate = useMemo(
    () => calculateDebtFreeDate(comparison.accelerated.months),
    [comparison.accelerated.months]
  );

  const healthScore = useMemo(
    () =>
      calculateFinancialHealthScore({
        monthlyIncome,
        cashAssets,
        debts,
        subscriptions,
        goals,
      }),
    [monthlyIncome, cashAssets, debts, subscriptions, goals]
  );

  const effectivePlan = useMemo(() => getEffectivePlan(planState), [planState]);

  const handleSelectPlan = (tier: "free" | "trial") => {
    const now = new Date().toISOString();
    if (tier === "trial") {
      if (planState.trialStartedAt) {
        setLastPayoffNotice(
          `${TRIAL_DAYS} günlük pulsuz sınaq müddətini artıq istifadə etmisən.`
        );
        setTimeout(() => setLastPayoffNotice(null), 5000);
        return;
      }
      setPlanState({
        tier: "trial",
        trialStartedAt: now,
        activatedAt: now,
      });
      setLastPayoffNotice(
        `${TRIAL_DAYS} günlük pulsuz sınaq aktiv oldu! Bütün statistikalar, Avto-Kart və Telegram xatırlatması açıldı.`
      );
    } else {
      setPlanState((prev) => ({
        tier: "free",
        trialStartedAt: prev.trialStartedAt,
        activatedAt: null,
      }));
      setLastPayoffNotice(
        "Pulsuz plana qayıtdın. Statistikalar yenidən kilidləndi."
      );
    }
    setTimeout(() => setLastPayoffNotice(null), 6000);
  };

  const handlePaidActivated = (
    tier: "monthly" | "lifetime",
    activatedAt: string
  ) => {
    setPlanState((prev) => ({
      tier,
      trialStartedAt: prev.trialStartedAt,
      activatedAt,
    }));
    setLastPayoffNotice(
      tier === "lifetime"
        ? `Ömürlük Pro (${LIFETIME_PRICE_AZN.toFixed(2)} ₼) təsdiqləndi! Ömür boyu 0 reklam və bütün yeniliklər sənindir.`
        : `Aylıq Premium (${MONTHLY_PRICE_AZN.toFixed(2)} ₼/ay) təsdiqləndi! Artıq 0 reklam və bütün statistikalar açıqdır.`
    );
    setTimeout(() => setLastPayoffNotice(null), 6000);
  };

  const handleToggleChallenge = (id: string) => {
    setCompletedChallengeIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleApplyPayday = (
    newIncome: number,
    extraDebtBudget: number,
    goalDeposit: number
  ) => {
    setMonthlyIncome(newIncome);
    setExtraMonthly(extraDebtBudget);
    if (goalDeposit > 0) {
      setCashAssets((prev) => prev + goalDeposit);
    }
    setLastPayoffNotice(
      `Maaş bölgüsü tətbiq edildi! Aylıq gəlir ${formatAZN(newIncome)}, borca əlavə +${formatAZN(extraDebtBudget)}/ay və təcili fonda +${formatAZN(goalDeposit)} qeyd olundu.`
    );
    setTimeout(() => setLastPayoffNotice(null), 6000);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    router.refresh();
  };

  const logPayment = (
    debtName: string,
    amount: number,
    source: PaymentRecord["source"]
  ) => {
    if (amount <= 0) return;
    setPaymentHistory((prev) => [
      {
        id: `pay-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        debtName,
        amount: Number(amount.toFixed(2)),
        source,
      },
      ...prev,
    ]);
  };

  const handleAddDebt = (newDebt: Omit<Debt, "id">) => {
    setDebts((prev) => [{ ...newDebt, id: `debt-${Date.now()}` }, ...prev]);
    setIsDemoMode(false);
  };

  const handleUpdateDebt = (id: string, updated: Omit<Debt, "id">) => {
    setDebts((prev) => prev.map((d) => (d.id === id ? { ...updated, id } : d)));
    setIsDemoMode(false);
  };

  const handleDeleteDebt = (id: string) => {
    setDebts((prev) => prev.filter((d) => d.id !== id));
    setIsDemoMode(false);
  };

  const handleQuickPay = (
    id: string,
    amount: number,
    source: PaymentRecord["source"] = "manual"
  ) => {
    const found = debts.find((d) => d.id === id);
    if (!found) return;
    const paid = Math.min(found.balance, amount);
    const shouldAdvanceMonth =
      source === "calendar" || paid >= found.minPayment;
    setDebts((prev) =>
      prev
        .map((d) => {
          if (d.id !== id) return d;
          const nextBalance = Number(Math.max(0, d.balance - paid).toFixed(2));
          const nextPaidMonths =
            shouldAdvanceMonth && d.totalMonths && d.totalMonths > 0
              ? Math.min(d.totalMonths, (d.paidMonths ?? 0) + 1)
              : d.paidMonths;
          return {
            ...d,
            balance: nextBalance,
            paidMonths: nextPaidMonths,
          };
        })
        .filter((d) => d.balance > 0)
    );
    logPayment(found.name, paid, source);
    setIsDemoMode(false);
  };

  const handleToggleCalendarPaid = (
    itemId: string,
    kind: "debt" | "subscription",
    title: string,
    amount: number,
    debtId?: string
  ) => {
    const already = paidCalendarIds.includes(itemId);
    if (already) {
      setPaidCalendarIds((prev) => prev.filter((x) => x !== itemId));
    } else {
      setPaidCalendarIds((prev) => [...prev, itemId]);
      if (kind === "debt" && debtId) {
        handleQuickPay(debtId, amount, "calendar");
      } else {
        logPayment(title, amount, "calendar");
      }
    }
  };

  const handleAddSubscription = (sub: Omit<Subscription, "id">) => {
    setSubscriptions((prev) => [
      { ...sub, id: `sub-${Date.now()}` },
      ...prev,
    ]);
    setIsDemoMode(false);
  };

  const handleUpdateSubscription = (
    id: string,
    updated: Omit<Subscription, "id">
  ) => {
    setSubscriptions((prev) =>
      prev.map((s) => (s.id === id ? { ...updated, id } : s))
    );
    setIsDemoMode(false);
  };

  const handleToggleRedirectSubscription = (id: string) => {
    const target = subscriptions.find((s) => s.id === id);
    if (!target) return;
    const willRedirect = target.status === "active";
    const monthlyAZN = getSubscriptionMonthlyAZN(target);

    setSubscriptions((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, status: willRedirect ? "redirected_to_debt" : "active" }
          : s
      )
    );
    setIsDemoMode(false);

    if (willRedirect) {
      setLastPayoffNotice(
        `"${target.name}" dayandırıldı — hər ay cibində qalan +${formatAZN(monthlyAZN)} avtomatik borc planına əlavə olundu.`
      );
      setTimeout(() => setLastPayoffNotice(null), 6000);
    }
  };

  const handleDeleteSubscription = (id: string) => {
    setSubscriptions((prev) => prev.filter((s) => s.id !== id));
    setIsDemoMode(false);
  };

  const handleAddTransaction = (tx: Omit<Transaction, "id">) => {
    setTransactions((prev) => [{ ...tx, id: `tx-${Date.now()}` }, ...prev]);
    setIsDemoMode(false);
  };

  const handleImportTransactions = (txs: Transaction[]) => {
    setTransactions((prev) => [...txs, ...prev]);
    setIsDemoMode(false);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleApplyRoundUpPayoff = () => {
    if (roundUpTotal <= 0 || debts.length === 0) return;

    const sorted = [...debts].sort((a, b) =>
      strategy === "avalanche" ? b.apr - a.apr : a.balance - b.balance
    );
    const target = sorted[0];

    handleQuickPay(target.id, Math.min(target.balance, roundUpTotal), "roundup");
    setTransactions([]);
    setLastPayoffNotice(
      `Əla! Yığılan ${formatAZN(roundUpTotal)} xırda pul "${target.name}" borcundan çıxıldı.`
    );
    setTimeout(() => setLastPayoffNotice(null), 6000);
  };

  const handleUpdateBudget = (category: string, limit: number) => {
    setBudgets((prev) =>
      prev.map((b) => (b.category === category ? { ...b, limit } : b))
    );
  };

  const handleAddGoal = (goal: Omit<SavingsGoal, "id">) => {
    setGoals((prev) => [{ ...goal, id: `goal-${Date.now()}` }, ...prev]);
    setIsDemoMode(false);
  };

  const handleUpdateGoal = (id: string, updated: Omit<SavingsGoal, "id">) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...updated, id } : g))
    );
    setIsDemoMode(false);
  };

  const handleRestoreBackup = (data: Record<string, unknown>) => {
    if (Array.isArray(data.debts)) setDebts(data.debts as Debt[]);
    if (Array.isArray(data.transactions))
      setTransactions(data.transactions as Transaction[]);
    if (Array.isArray(data.subscriptions))
      setSubscriptions(data.subscriptions as Subscription[]);
    if (Array.isArray(data.paymentHistory))
      setPaymentHistory(data.paymentHistory as PaymentRecord[]);
    if (Array.isArray(data.budgets))
      setBudgets(data.budgets as CategoryBudget[]);
    if (Array.isArray(data.goals)) setGoals(data.goals as SavingsGoal[]);
    if (typeof data.monthlyIncome === "number")
      setMonthlyIncome(data.monthlyIncome);
    if (typeof data.cashAssets === "number") setCashAssets(data.cashAssets);
    if (typeof data.roundUpStep === "number") setRoundUpStep(data.roundUpStep);
    if (typeof data.payoffThreshold === "number")
      setPayoffThreshold(data.payoffThreshold);
    setIsDemoMode(false);
  };

  const handleContributeGoal = (id: string, amount: number) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === id
          ? {
              ...g,
              currentAmount: Math.min(g.targetAmount, g.currentAmount + amount),
            }
          : g
      )
    );
  };

  const handleDeleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const handleClearForOwnData = () => {
    setDebts([]);
    setTransactions([]);
    setSubscriptions([]);
    setPaymentHistory([]);
    setPaidCalendarIds([]);
    setGoals([]);
    setIsDemoMode(false);
    setActiveTab("debts");
  };

  const handleRestoreDemo = () => {
    setDebts(INITIAL_DEBTS);
    setTransactions(INITIAL_TRANSACTIONS);
    setSubscriptions(getInitialSubscriptions());
    setPaymentHistory(getInitialPaymentHistory());
    setPaidCalendarIds([]);
    setBudgets(INITIAL_BUDGETS);
    setGoals(getInitialGoals());
    setMonthlyIncome(1850);
    setCashAssets(2400);
    setRoundUpStep(5);
    setPayoffThreshold(20);
    setStrategy("avalanche");
    setExtraMonthly(50);
    setIsDemoMode(true);
  };

  const navItems: Array<{
    id: TabId;
    label: string;
    mobileLabel: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: "overview",
      label: "Əsas ekran",
      mobileLabel: "Əsas",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "debts",
      label: "Borclarım",
      mobileLabel: "Borclar",
      icon: <CreditCard className="h-4 w-4" />,
    },
    {
      id: "calendar",
      label: "Təqvim",
      mobileLabel: "Təqvim",
      icon: <CalendarDays className="h-4 w-4" />,
    },
    {
      id: "subscriptions",
      label: "Abunəliklər",
      mobileLabel: "Abunəlik",
      icon: <Repeat className="h-4 w-4" />,
      badge: upcomingSubsCount > 0 ? upcomingSubsCount : undefined,
    },
    {
      id: "budget",
      label: "Büdcə & Yığım",
      mobileLabel: "Büdcə",
      icon: <PiggyBank className="h-4 w-4" />,
    },
  ];

  const meta = TAB_META[activeTab];
  const userInitials = user
    ? user.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "";

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f7f6f2] text-[#111315] pb-36 md:pb-0">
      {/* Sticky Frosted Glass Pill Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#e6e4dd] bg-[#f7f6f2]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2.5 transition hover:opacity-90"
            title="Ana səhifəyə qayıt"
          >
            <svg
              width="30"
              height="30"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="14" cy="14" r="10.5" stroke="#111315" strokeWidth="2.1" />
              <path
                d="M8.5 19.5L19.5 8.5"
                stroke="#0f5132"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </svg>
            <span
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: "17px",
                fontWeight: 700,
                letterSpacing: "-0.025em",
              }}
              className="text-[#111315]"
            >
              Sifira
            </span>
          </Link>

          <nav
            aria-label="Tətbiq bölmələri"
            className="hidden items-center gap-1 rounded-full border border-[#e6e4dd] bg-white/95 p-1 md:flex"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${
                    active
                      ? "bg-[#e8f4ee] text-[#0f5132] ring-1 ring-[#0f5132]/25"
                      : "text-[#57534e] hover:bg-[#f2f0ea] hover:text-[#111315]"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="rounded-full bg-[#fef3c7] px-1.5 py-0.5 text-[10px] font-bold text-[#b45309]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPricingOpen(true)}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold transition ${
                effectivePlan.tier === "lifetime"
                  ? "border border-[#d97706]/40 bg-[#fef3c7] text-[#92400e] hover:bg-[#fde68a]"
                  : effectivePlan.isPro
                  ? "border border-[#0f5132]/35 bg-[#e8f4ee] text-[#0f5132] hover:bg-[#d7ebe0]"
                  : "border border-[#d97706]/40 bg-gradient-to-r from-emerald-500/20 to-amber-500/20 text-[#92400e] hover:brightness-110"
              }`}
              title={`Planlar və ${TRIAL_DAYS} günlük pulsuz sınaq`}
            >
              {effectivePlan.isPro ? (
                <Crown className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0f5132]" />
              )}
              <span className="hidden lg:inline">
                {effectivePlan.isPro
                  ? effectivePlan.badgeLabel
                  : `${TRIAL_DAYS} gün pulsuz`}
              </span>
              <span className="lg:hidden">
                {effectivePlan.isPro ? "Pro" : "Sına"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title="Profil, Excel Eksport və Ayarlar"
              aria-label="Ayarlar"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e6e4dd] bg-white text-[#44403c] transition hover:border-[#0f5132]/35 hover:text-[#111315]"
            >
              <Settings className="h-4 w-4" />
            </button>
            {user ? (
              <div className="flex shrink-0 items-center gap-2 rounded-full border border-[#e6e4dd] bg-white py-1 pr-2 pl-1.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#0f5132] to-[#14532d] text-[11px] font-bold text-white">
                  {userInitials}
                </span>
                <span className="hidden max-w-[100px] truncate text-xs font-medium text-[#111315] xl:inline">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Hesabdan çıx"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#57534e] transition hover:bg-[#eceae3] hover:text-[#be123c]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium text-[#44403c] transition hover:text-[#111315] xl:inline-flex"
                >
                  Daxil ol
                </Link>
                <Link
                  href="/register"
                  className="inline-flex shrink-0 whitespace-nowrap items-center rounded-full bg-[#0f5132] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0b3d26]"
                >
                  Pulsuz başla
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* PWA Home-Screen Install Banner (Android/iOS) */}
        <PwaInstallBanner />

        {/* Personalized App Command Banner */}
        <section className="relative overflow-hidden rounded-[22px] border border-[#e6e4dd] bg-white p-4 sm:rounded-[26px] sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 right-0 h-56 w-80 opacity-60 blur-2xl"
            style={{
              background:
                "radial-gradient(circle at 60% 40%, rgba(16,185,129,0.22), transparent 65%)",
            }}
          />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className="text-[10.5px] uppercase tracking-[0.16em] text-[#0f5132]"
              >
                {meta.eyebrow}
              </span>
              <h1
                style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: "clamp(1.5rem, 2.8vw, 2.1rem)",
                  lineHeight: 1.1,
                  letterSpacing: "-0.025em",
                }}
                className="mt-1.5 font-semibold text-[#111315]"
              >
                {user && activeTab === "overview"
                  ? `Salam, ${user.name.split(" ")[0]} — `
                  : `${meta.title} `}
                <em
                  style={{
                    fontFamily: "'Instrument Serif', Georgia, serif",
                    fontStyle: "italic",
                    fontWeight: 400,
                  }}
                  className="text-[#0f5132]"
                >
                  {meta.accent}
                </em>
              </h1>
              <p
                style={{ fontVariantNumeric: "tabular-nums" }}
                className="mt-1.5 text-xs text-[#57534e] sm:text-sm"
              >
                Cəmi borcun:{" "}
                <strong className="text-[#111315]">{formatAZN(totalDebt)}</strong> ·
                Bu planla{" "}
                <strong className="text-[#0f5132]">
                  {comparison.monthsSaved} ay daha tez
                </strong>{" "}
                bitir və{" "}
                <strong className="text-[#b45309]">
                  {formatAZN(comparison.interestSaved)}
                </strong>{" "}
                daha az faiz ödəyirsən.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setTrailerOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#dcd9cf] bg-white px-3.5 py-2 text-xs font-semibold text-[#111315] transition hover:border-[#0f5132]/40 hover:text-[#0f5132]"
              >
                ▶ Necə işləyir?
              </button>
              {isDemoMode ? (
                <button
                  type="button"
                  onClick={handleClearForOwnData}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0f5132]/30 bg-[#eef6f1] px-3.5 py-2 text-xs font-semibold text-[#0f5132] transition hover:bg-[#dff0e7]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Təmizlə, öz borclarımı yazım
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRestoreDemo}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e4dd] bg-[#f2f0ea] px-3.5 py-2 text-xs font-medium text-[#44403c] transition hover:bg-[#eceae3] hover:text-[#111315]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Nümunəyə qayıt
                </button>
              )}

              <img
                src={meta.icon}
                alt=""
                aria-hidden="true"
                width={56}
                height={56}
                className="hidden h-14 w-14 shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_12px_20px_rgba(0,0,0,0.5)] sm:block"
              />
            </div>
          </div>
        </section>

        {/* Active Tab Content */}
        {activeTab === "overview" && (
          <OverviewTab
            debts={debts}
            comparison={comparison}
            strategy={strategy}
            setStrategy={setStrategy}
            extraMonthly={extraMonthly}
            setExtraMonthly={setExtraMonthly}
            cashbackMonthly={cashbackMonthly}
            setCashbackMonthly={setCashbackMonthly}
            roundUpTotal={roundUpTotal}
            roundUpStep={roundUpStep}
            payoffThreshold={payoffThreshold}
            redirectedSubsMonthly={redirectedSubsMonthly}
            safeToSpend={safeToSpend}
            debtFreeDate={debtFreeDate}
            healthScore={healthScore}
            onOpenPayday={() => setPaydayOpen(true)}
            onOpenShareCard={() => setShareOpen(true)}
            onApplyRoundUpPayoff={handleApplyRoundUpPayoff}
            lastPayoffNotice={lastPayoffNotice}
            canViewStats={effectivePlan.canViewStats}
            trialUsed={effectivePlan.trialUsed}
            onStartTrial={() => handleSelectPlan("trial")}
            onOpenPricing={() => setPricingOpen(true)}
          />
        )}

        {activeTab === "debts" && (
          <DebtsTab
            debts={debts}
            paymentHistory={paymentHistory}
            onAddDebt={handleAddDebt}
            onUpdateDebt={handleUpdateDebt}
            onDeleteDebt={handleDeleteDebt}
            onQuickPay={handleQuickPay}
            isPro={effectivePlan.isPro}
            onOpenPricing={() => setPricingOpen(true)}
            onOpenWhatIf={() => setWhatIfOpen(true)}
          />
        )}

        {activeTab === "calendar" && (
          <CalendarTab
            debts={debts}
            subscriptions={subscriptions}
            paidItemIds={paidCalendarIds}
            onTogglePaid={handleToggleCalendarPaid}
            isPro={effectivePlan.isPro}
            trialUsed={effectivePlan.trialUsed}
            onStartTrial={() => handleSelectPlan("trial")}
            onOpenPricing={() => setPricingOpen(true)}
          />
        )}

        {activeTab === "subscriptions" && (
          <SubscriptionsTab
            subscriptions={subscriptions}
            onAddSubscription={handleAddSubscription}
            onUpdateSubscription={handleUpdateSubscription}
            onToggleRedirect={handleToggleRedirectSubscription}
            onDeleteSubscription={handleDeleteSubscription}
            isPro={effectivePlan.isPro}
            onOpenPricing={() => setPricingOpen(true)}
          />
        )}

        {activeTab === "budget" && (
          <div className="space-y-6">
            {/* Inner Sub-Tab Pill Switcher */}
            <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-[#e6e4dd] bg-white p-1 sm:rounded-full">
              <button
                type="button"
                onClick={() => setBudgetSubTab("plan")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  budgetSubTab === "plan"
                    ? "bg-[#0f5132] text-white"
                    : "text-[#57534e] hover:text-[#111315]"
                }`}
              >
                Maaş, Limitlər &amp; Hədəflər
              </button>
              <button
                type="button"
                onClick={() => setBudgetSubTab("roundups")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  budgetSubTab === "roundups"
                    ? "bg-[#0f5132] text-white"
                    : "text-[#57534e] hover:text-[#111315]"
                }`}
              >
                Xırda Yığım &amp; Xərclər ({formatAZN(roundUpTotal)})
              </button>
              <button
                type="button"
                onClick={() => setBudgetSubTab("auto")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  budgetSubTab === "auto"
                    ? "bg-[#0f5132] text-white"
                    : "text-[#0f5132] hover:bg-[#eef6f1] hover:text-[#14532d]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    budgetSubTab === "auto" ? "bg-[#f7f6f2]" : "bg-[#0f5132]"
                  }`}
                />
                Avto-Kart (0 ₼)
              </button>
            </div>

            {budgetSubTab === "plan" ? (
              <BudgetGoalsTab
                monthlyIncome={monthlyIncome}
                setMonthlyIncome={setMonthlyIncome}
                cashAssets={cashAssets}
                setCashAssets={setCashAssets}
                debts={debts}
                subscriptions={subscriptions}
                transactions={transactions}
                budgets={budgets}
                onUpdateBudget={handleUpdateBudget}
                goals={goals}
                completedChallengeIds={completedChallengeIds}
                onToggleChallenge={handleToggleChallenge}
                onAddGoal={handleAddGoal}
                onUpdateGoal={handleUpdateGoal}
                onContributeGoal={handleContributeGoal}
                onDeleteGoal={handleDeleteGoal}
                canViewStats={effectivePlan.canViewStats}
                trialUsed={effectivePlan.trialUsed}
                onStartTrial={() => handleSelectPlan("trial")}
                onOpenPricing={() => setPricingOpen(true)}
              />
            ) : budgetSubTab === "roundups" ? (
              <RoundUpTab
                transactions={transactions}
                roundUpStep={roundUpStep}
                setRoundUpStep={setRoundUpStep}
                payoffThreshold={payoffThreshold}
                setPayoffThreshold={setPayoffThreshold}
                roundUpTotal={roundUpTotal}
                onAddTransaction={handleAddTransaction}
                onImportTransactions={handleImportTransactions}
                onDeleteTransaction={handleDeleteTransaction}
                onApplyRoundUpPayoff={handleApplyRoundUpPayoff}
              />
            ) : (
              <AutoConnectTab
                roundUpStep={roundUpStep}
                onImportTransactions={handleImportTransactions}
                isPro={effectivePlan.isPro}
                trialUsed={effectivePlan.trialUsed}
                onStartTrial={() => handleSelectPlan("trial")}
                onOpenPricing={() => setPricingOpen(true)}
                onWebhookLiveSynced={(incoming) => {
                  setTransactions((prev) => {
                    const existingIds = new Set(prev.map((p) => p.id));
                    const fresh = incoming.filter(
                      (i) => !existingIds.has(i.id)
                    );
                    return fresh.length > 0 ? [...fresh, ...prev] : prev;
                  });
                  setIsDemoMode(false);
                }}
              />
            )}
          </div>
        )}
      </main>

      {/* Payday Routine, Shareable Wrapped Card, What-If & Pricing Modals */}
      <PricingModal
        open={pricingOpen}
        onClose={() => setPricingOpen(false)}
        effectivePlan={effectivePlan}
        onSelectPlan={handleSelectPlan}
        onPaidActivated={handlePaidActivated}
      />
      <WhatIfModal
        open={whatIfOpen}
        onClose={() => setWhatIfOpen(false)}
        debts={debts}
        subscriptions={subscriptions}
        transactions={transactions}
        monthlyIncome={monthlyIncome}
        extraMonthly={extraMonthly}
        roundUpTotal={roundUpTotal}
        redirectedSubsMonthly={redirectedSubsMonthly}
        strategy={strategy}
      />
      <PaydayModal
        open={paydayOpen}
        onClose={() => setPaydayOpen(false)}
        monthlyIncome={monthlyIncome}
        debts={debts}
        subscriptions={subscriptions}
        onApplyPayday={handleApplyPayday}
      />
      <ShareCardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        userName={user?.name}
        health={healthScore}
        debtFree={debtFreeDate}
        monthsSaved={comparison.monthsSaved}
        interestSaved={comparison.interestSaved}
        completedChallenges={completedChallengeIds.length}
        transactions={transactions}
      />

      {/* Settings, Profile & Export Modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        user={user}
        onUserUpdated={(updated) => setUser(updated)}
        debts={debts}
        subscriptions={subscriptions}
        transactions={transactions}
        paymentHistory={paymentHistory}
        goals={goals}
        fullBackupData={{
          debts,
          transactions,
          subscriptions,
          paymentHistory,
          budgets,
          goals,
          monthlyIncome,
          cashAssets,
          roundUpStep,
          payoffThreshold,
          strategy,
          extraMonthly,
        }}
        onRestoreBackup={handleRestoreBackup}
        isPro={effectivePlan.isPro}
        onOpenPricing={() => setPricingOpen(true)}
        monthlyIncome={monthlyIncome}
        health={healthScore}
        debtFree={debtFreeDate}
        interestSaved={comparison.interestSaved}
        monthsSaved={comparison.monthsSaved}
      />

      {/* 5-Scene Interactive Product Trailer / Guide */}
      <ProductTrailerModal
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        ctaLabel="Öz məlumatlarımı yazım →"
        onCtaClick={() => setOnboardingOpen(true)}
      />

      {/* 30-Second Onboarding Wizard */}
      <OnboardingWizard
        open={onboardingOpen}
        onOpenTrailer={() => {
          setOnboardingOpen(false);
          setTrailerOpen(true);
        }}
        onClose={() => {
          setOnboardingOpen(false);
          try {
            localStorage.setItem("sifira_onboarded_v1", "1");
          } catch {}
        }}
        onComplete={(income, firstDebt) => {
          setMonthlyIncome(income);
          setTransactions([]);
          setSubscriptions([]);
          setPaymentHistory([]);
          if (firstDebt) {
            setDebts([
              {
                ...firstDebt,
                id: `debt-${Date.now()}`,
              },
            ]);
            setLastPayoffNotice(
              `İlk borcun ("${firstDebt.name}") və aylıq gəlirin (${formatAZN(
                income
              )}) qeyd edildi!`
            );
          } else {
            setDebts([]);
            setLastPayoffNotice(
              `Borcsuz büdcə rejimi hazırdır! Aylıq gəlirin: ${formatAZN(income)}.`
            );
          }
          setIsDemoMode(false);
          setTimeout(() => setLastPayoffNotice(null), 5000);
          setOnboardingOpen(false);
          try {
            localStorage.setItem("sifira_onboarded_v1", "1");
          } catch {}
        }}
      />

      {/* 1-Tap Quick Expense FAB (Bottom-Left) */}
      <QuickExpenseFab
        roundUpStep={roundUpStep}
        hasDebts={debts.length > 0}
        onAddTransaction={handleAddTransaction}
      />

      {/* Floating Bottom-Right AI Assistant Widget */}
      <FloatingAiWidget
        debts={debts}
        transactions={transactions}
        subscriptions={subscriptions}
        roundUpStep={roundUpStep}
        extraMonthly={extraMonthly}
        strategy={strategy}
        isPro={effectivePlan.isPro}
        onOpenPricing={() => setPricingOpen(true)}
      />

      {/* Compact Monolith App Footer */}
      <footer className="mt-8 border-t border-[#e6e4dd] bg-[#f7f6f2]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-[#78716c] sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[#44403c]">
              <span className="h-2 w-2 rounded-full bg-[#0f5132]" />
              Sistemlər aktiv
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5">
              <Database
                className={`h-3.5 w-3.5 ${
                  dbConnected ? "text-[#0f5132]" : "text-[#b45309]"
                }`}
              />
              {dbConnected ? "PostgreSQL aktiv" : "Lokal yaddaş (0 ₼)"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className="transition hover:text-[#111315]">
              Ana səhifə
            </Link>
            <Link href="/privacy" className="transition hover:text-[#111315]">
              Məxfilik
            </Link>
            <Link href="/terms" className="transition hover:text-[#111315]">
              Şərtlər
            </Link>
            <Link href="/refund" className="transition hover:text-[#111315]">
              Geri ödəniş
            </Link>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new Event("sifira:open-cookie-consent"))
              }
              className="transition hover:text-[#111315]"
            >
              Cookie seçimləri
            </button>
            <span className="text-[#78716c]">© 2026 Sifira · Bakı</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Nav (5 clean tabs + iOS Safe Area) */}
      <nav
        aria-label="Mobil naviqasiya"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#e6e4dd] bg-white/95 px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden"
      >
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`relative flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition ${
              activeTab === item.id ? "text-[#0f5132]" : "text-[#57534e]"
            }`}
          >
            {item.icon}
            <span className="truncate">{item.mobileLabel}</span>
            {item.badge !== undefined && (
              <span className="absolute top-0.5 right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#b45309] px-1 text-[9px] font-bold text-white">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}
