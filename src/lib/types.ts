export type DebtType =
  | "taksit"
  | "istehlak"
  | "avtomobil"
  | "ipoteka"
  | "lombard"
  | "sexsi";

export interface Debt {
  id: string;
  name: string;
  bank: string;
  type: DebtType;
  balance: number; // AZN
  apr: number; // Annual percentage rate (e.g. 22 for 22%)
  minPayment: number; // Monthly minimum payment (AZN)
  dueDay: number; // 1-28
  creditLimit?: number; // Optional credit limit for utilization %
  promoEndDate?: string; // Optional 0% grace/promo expiry YYYY-MM-DD
  paidMonths?: number; // Optional taksit paid months (e.g. 4 of 12)
  totalMonths?: number; // Optional taksit total months (e.g. 12)
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  merchant: string;
  category: string;
  amount: number; // AZN
}

export type PayoffStrategy = "avalanche" | "snowball";

export interface PayoffMonthPoint {
  month: number;
  label: string;
  baselineBalance: number;
  acceleratedBalance: number;
}

export interface DebtPayoffEvent {
  debtId: string;
  name: string;
  paidOffMonth: number;
}

export interface SimulationSummary {
  months: number;
  totalInterest: number;
  totalPaid: number;
  payoffOrder: DebtPayoffEvent[];
  monthlyBalances: number[];
}

export interface ComparisonResult {
  baseline: SimulationSummary;
  accelerated: SimulationSummary;
  monthsSaved: number;
  interestSaved: number;
  chartData: PayoffMonthPoint[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export type CurrencyCode = "AZN" | "USD" | "EUR";
export type BillingCycle = "monthly" | "yearly";
export type SubscriptionStatus = "active" | "redirected_to_debt";

export interface Subscription {
  id: string;
  name: string;
  planName: string;
  category: string;
  price: number;
  currency: CurrencyCode;
  billingCycle: BillingCycle;
  nextBillingDate: string; // YYYY-MM-DD
  status: SubscriptionStatus;
}

export interface PaymentRecord {
  id: string;
  date: string; // YYYY-MM-DD
  debtName: string;
  amount: number; // AZN
  source: "manual" | "bonus" | "roundup" | "calendar";
}

export interface CategoryBudget {
  category: string;
  limit: number; // Monthly limit in AZN
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number; // AZN
  currentAmount: number; // AZN
  deadline?: string; // YYYY-MM-DD
}
