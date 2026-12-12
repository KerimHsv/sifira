import {
  CategoryBudget,
  Debt,
  PaymentRecord,
  SavingsGoal,
  Subscription,
  Transaction,
} from "./types";

function daysFromToday(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getInitialSubscriptions(): Subscription[] {
  return [
    {
      id: "sub-1",
      name: "ChatGPT",
      planName: "Plus",
      category: "Süni İntellekt",
      price: 20,
      currency: "USD",
      billingCycle: "monthly",
      nextBillingDate: daysFromToday(2),
      status: "active",
    },
    {
      id: "sub-2",
      name: "Netflix",
      planName: "Standart",
      category: "Əyləncə & Musiqi",
      price: 9.99,
      currency: "EUR",
      billingCycle: "monthly",
      nextBillingDate: daysFromToday(4),
      status: "active",
    },
    {
      id: "sub-3",
      name: "Spotify",
      planName: "Individual",
      category: "Əyləncə & Musiqi",
      price: 4.99,
      currency: "USD",
      billingCycle: "monthly",
      nextBillingDate: daysFromToday(11),
      status: "active",
    },
    {
      id: "sub-4",
      name: "Wolt+",
      planName: "Aylıq",
      category: "Çatdırılma",
      price: 7.99,
      currency: "AZN",
      billingCycle: "monthly",
      nextBillingDate: daysFromToday(16),
      status: "active",
    },
    {
      id: "sub-5",
      name: "iCloud+",
      planName: "200 GB",
      category: "Bulud & Yaddaş",
      price: 2.99,
      currency: "USD",
      billingCycle: "monthly",
      nextBillingDate: daysFromToday(21),
      status: "active",
    },
    {
      id: "sub-6",
      name: "Azercell Tarif",
      planName: "İstəSən 20",
      category: "Mobil & İnternet",
      price: 20,
      currency: "AZN",
      billingCycle: "monthly",
      nextBillingDate: daysFromToday(9),
      status: "active",
    },
  ];
}

export const INITIAL_DEBTS: Debt[] = [
  {
    id: "debt-1",
    name: "Birbank Taksit (Telefon)",
    bank: "Kapital Bank",
    type: "taksit",
    balance: 1150,
    apr: 0,
    minPayment: 192,
    dueDay: 10,
    creditLimit: 2000,
    promoEndDate: daysFromToday(6),
    paidMonths: 4,
    totalMonths: 12,
  },
  {
    id: "debt-2",
    name: "ABB Nağd Kredit",
    bank: "ABB",
    type: "istehlak",
    balance: 4800,
    apr: 21.5,
    minPayment: 235,
    dueDay: 15,
  },
  {
    id: "debt-3",
    name: "LeoBank Kredit Limiti",
    bank: "LeoBank",
    type: "taksit",
    balance: 920,
    apr: 26,
    minPayment: 85,
    dueDay: 22,
    creditLimit: 1200,
  },
  {
    id: "debt-4",
    name: "Avtomobil Krediti",
    bank: "Bank Respublika",
    type: "avtomobil",
    balance: 8400,
    apr: 16.5,
    minPayment: 340,
    dueDay: 5,
  },
];

export const INITIAL_BUDGETS: CategoryBudget[] = [
  { category: "Market", limit: 350 },
  { category: "Yemək", limit: 150 },
  { category: "Kafe", limit: 70 },
  { category: "Nəqliyyat", limit: 90 },
  { category: "Yanacaq", limit: 140 },
  { category: "Alış-veriş", limit: 180 },
];

export function getInitialGoals(): SavingsGoal[] {
  return [
    {
      id: "goal-1",
      name: "Təcili Ehtiyat Fondu",
      targetAmount: 3000,
      currentAmount: 1250,
      deadline: daysFromToday(180),
    },
    {
      id: "goal-2",
      name: "Yay Tətili",
      targetAmount: 1500,
      currentAmount: 420,
      deadline: daysFromToday(150),
    },
    {
      id: "goal-3",
      name: "Yeni Noutbuk",
      targetAmount: 2200,
      currentAmount: 730,
      deadline: daysFromToday(240),
    },
    {
      id: "goal-4",
      name: "Toy / Xeyir-Şər & Bayram Fondu",
      targetAmount: 800,
      currentAmount: 250,
      deadline: daysFromToday(90),
    },
  ];
}

export function getInitialPaymentHistory(): PaymentRecord[] {
  return [
    {
      id: "pay-1",
      date: daysFromToday(-2),
      debtName: "LeoBank Kredit Limiti",
      amount: 100,
      source: "bonus",
    },
    {
      id: "pay-2",
      date: daysFromToday(-7),
      debtName: "ABB Nağd Kredit",
      amount: 235,
      source: "calendar",
    },
    {
      id: "pay-3",
      date: daysFromToday(-12),
      debtName: "LeoBank Kredit Limiti",
      amount: 24.5,
      source: "roundup",
    },
  ];
}

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "tx-1",
    date: "2026-12-11",
    merchant: "Bravo Supermarket",
    category: "Market",
    amount: 24.3,
  },
  {
    id: "tx-2",
    date: "2026-12-11",
    merchant: "Coffee Moffie",
    category: "Kafe",
    amount: 6.4,
  },
  {
    id: "tx-3",
    date: "2026-12-10",
    merchant: "Bolt Taksi",
    category: "Nəqliyyat",
    amount: 4.8,
  },
  {
    id: "tx-4",
    date: "2026-12-09",
    merchant: "Wolt — Mado",
    category: "Yemək",
    amount: 17.2,
  },
  {
    id: "tx-5",
    date: "2026-12-08",
    merchant: "Azpetrol YDM",
    category: "Yanacaq",
    amount: 36.5,
  },
  {
    id: "tx-6",
    date: "2026-12-07",
    merchant: "Araz Market",
    category: "Market",
    amount: 13.15,
  },
  {
    id: "tx-7",
    date: "2026-12-06",
    merchant: "Trendyol",
    category: "Alış-veriş",
    amount: 42.6,
  },
  {
    id: "tx-8",
    date: "2026-12-05",
    merchant: "BakıKart Balans",
    category: "Nəqliyyat",
    amount: 8.5,
  },
  {
    id: "tx-9",
    date: "2026-12-04",
    merchant: "Zeytun Aptek",
    category: "Sağlamlıq",
    amount: 19.4,
  },
  {
    id: "tx-10",
    date: "2026-12-02",
    merchant: "CinemaPlus",
    category: "Əyləncə",
    amount: 22.0,
  },
];
