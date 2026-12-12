import {
  ComparisonResult,
  CurrencyCode,
  Debt,
  DebtPayoffEvent,
  PayoffMonthPoint,
  PayoffStrategy,
  SimulationSummary,
  Subscription,
  Transaction,
} from "./types";

export const CURRENCY_TO_AZN: Record<CurrencyCode, number> = {
  AZN: 1,
  USD: 1.7,
  EUR: 1.85,
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  AZN: "₼",
  USD: "$",
  EUR: "€",
};

export const SUBSCRIPTION_CATEGORIES = [
  "Kommunal & Ev",
  "Əyləncə & Musiqi",
  "Süni İntellekt",
  "Bulud & Yaddaş",
  "Çatdırılma",
  "Mobil & İnternet",
  "İdman & Sağlamlıq",
  "Proqram & İş",
  "Digər",
];

export interface SubscriptionPreset {
  name: string;
  planName: string;
  category: string;
  price: number;
  currency: CurrencyCode;
  billingCycle: "monthly" | "yearly";
}

export const POPULAR_SUBSCRIPTION_PRESETS: SubscriptionPreset[] = [
  {
    name: "Spotify",
    planName: "Individual",
    category: "Əyləncə & Musiqi",
    price: 4.99,
    currency: "USD",
    billingCycle: "monthly",
  },
  {
    name: "Netflix",
    planName: "Standart",
    category: "Əyləncə & Musiqi",
    price: 9.99,
    currency: "EUR",
    billingCycle: "monthly",
  },
  {
    name: "ChatGPT",
    planName: "Plus",
    category: "Süni İntellekt",
    price: 20,
    currency: "USD",
    billingCycle: "monthly",
  },
  {
    name: "YouTube",
    planName: "Premium",
    category: "Əyləncə & Musiqi",
    price: 6.99,
    currency: "USD",
    billingCycle: "monthly",
  },
  {
    name: "iCloud+",
    planName: "200 GB",
    category: "Bulud & Yaddaş",
    price: 2.99,
    currency: "USD",
    billingCycle: "monthly",
  },
  {
    name: "Wolt+",
    planName: "Aylıq",
    category: "Çatdırılma",
    price: 7.99,
    currency: "AZN",
    billingCycle: "monthly",
  },
  {
    name: "Azercell / Bakcell",
    planName: "İstəSən / Klass",
    category: "Mobil & İnternet",
    price: 18,
    currency: "AZN",
    billingCycle: "monthly",
  },
  {
    name: "Fitnes Zalı",
    planName: "Limitsiz",
    category: "İdman & Sağlamlıq",
    price: 75,
    currency: "AZN",
    billingCycle: "monthly",
  },
  {
    name: "Azərişıq",
    planName: "Aylıq təxmini",
    category: "Kommunal & Ev",
    price: 35,
    currency: "AZN",
    billingCycle: "monthly",
  },
  {
    name: "Azəriqaz",
    planName: "Qış / Smart-kart",
    category: "Kommunal & Ev",
    price: 45,
    currency: "AZN",
    billingCycle: "monthly",
  },
  {
    name: "Azərsu",
    planName: "Aylıq",
    category: "Kommunal & Ev",
    price: 12,
    currency: "AZN",
    billingCycle: "monthly",
  },
  {
    name: "Ev İnterneti (CityNet/KATV)",
    planName: "Fiber",
    category: "Kommunal & Ev",
    price: 25,
    currency: "AZN",
    billingCycle: "monthly",
  },
  {
    name: "MTK / Bina Komendant",
    planName: "Aylıq",
    category: "Kommunal & Ev",
    price: 30,
    currency: "AZN",
    billingCycle: "monthly",
  },
  {
    name: "Ev Kirayəsi",
    planName: "Aylıq",
    category: "Kommunal & Ev",
    price: 450,
    currency: "AZN",
    billingCycle: "monthly",
  },
  {
    name: "Adobe Creative Cloud",
    planName: "All Apps",
    category: "Proqram & İş",
    price: 19.99,
    currency: "USD",
    billingCycle: "monthly",
  },
  {
    name: "Figma",
    planName: "Professional",
    category: "Proqram & İş",
    price: 15,
    currency: "USD",
    billingCycle: "monthly",
  },
];

export function convertToAZN(amount: number, currency: CurrencyCode): number {
  const rate = CURRENCY_TO_AZN[currency] ?? 1;
  return Number(((Number.isFinite(amount) ? amount : 0) * rate).toFixed(2));
}

export function getSubscriptionMonthlyAZN(sub: Subscription): number {
  const azn = convertToAZN(sub.price, sub.currency);
  return sub.billingCycle === "yearly" ? Number((azn / 12).toFixed(2)) : azn;
}

export function getSubscriptionYearlyAZN(sub: Subscription): number {
  const azn = convertToAZN(sub.price, sub.currency);
  return sub.billingCycle === "yearly" ? azn : Number((azn * 12).toFixed(2));
}

export function getDaysUntilRenewal(dateStr: string): number {
  if (!dateStr) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return 0;
  const target = new Date(y, m - 1, d);
  target.setHours(0, 0, 0, 0);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

function formatFixedGrouped(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < 0 ? "-" : "";
  const [intPart, decPart] = Math.abs(safe).toFixed(2).split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${sign}${grouped}.${decPart}`;
}

export function formatOriginalPrice(
  amount: number,
  currency: CurrencyCode
): string {
  const formatted = formatFixedGrouped(amount);
  return currency === "AZN"
    ? `${formatted} ₼`
    : `${CURRENCY_SYMBOLS[currency]}${formatted}`;
}

export const DEBT_TYPE_LABELS: Record<Debt["type"], string> = {
  taksit: "Taksit kartı",
  istehlak: "İstehlak krediti",
  avtomobil: "Avtomobil krediti",
  ipoteka: "İpoteka",
  lombard: "Qızıl-Lombard krediti",
  sexsi: "Şəxsi borc",
};

export const LOCAL_BANKS = [
  "Kapital Bank",
  "ABB",
  "LeoBank",
  "Unibank",
  "Paşa Bank",
  "Bank Respublika",
  "AccessBank",
  "Yelo Bank",
  "Digər",
];

export function formatAZN(amount: number): string {
  return `${formatFixedGrouped(amount)} ₼`;
}

/**
 * Calculates AZN spare change using integer qəpik math to prevent float drift.
 * Supports presets (1, 5, 10) and any custom positive step (e.g. 0.5, 2, 3, 20).
 */
export function calculateRoundUp(amount: number, step: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  if (!Number.isFinite(step) || step <= 0) return 0;

  const amountQepik = Math.round(amount * 100);
  const stepQepik = Math.max(1, Math.round(step * 100));
  const rem = amountQepik % stepQepik;
  if (rem === 0) return 0;
  return Number(((stepQepik - rem) / 100).toFixed(2));
}

export function calculateTotalRoundUps(
  transactions: Transaction[],
  step: number
): number {
  const total = transactions.reduce(
    (sum, tx) => sum + calculateRoundUp(tx.amount, step),
    0
  );
  return Number(total.toFixed(2));
}

function runSingleSimulation(
  debts: Debt[],
  extraMonthly: number,
  strategy: PayoffStrategy
): SimulationSummary {
  if (debts.length === 0) {
    return {
      months: 0,
      totalInterest: 0,
      totalPaid: 0,
      payoffOrder: [],
      monthlyBalances: [0],
    };
  }

  const working = debts.map((d) => ({
    ...d,
    remaining: Math.max(0, d.balance),
    paidOff: d.balance <= 0,
  }));

  const payoffOrder: DebtPayoffEvent[] = [];
  const totalInitial = working.reduce((s, d) => s + d.remaining, 0);
  const monthlyBalances: number[] = [Number(totalInitial.toFixed(2))];

  let month = 0;
  let totalInterest = 0;
  let totalPaid = 0;
  const MAX_MONTHS = 240;

  while (month < MAX_MONTHS && working.some((d) => d.remaining > 0.01)) {
    month += 1;

    // 1. Apply monthly interest
    for (const d of working) {
      if (d.remaining <= 0) continue;
      const monthlyRate = d.apr > 0 ? d.apr / 100 / 12 : 0;
      const interest = d.remaining * monthlyRate;
      d.remaining += interest;
      totalInterest += interest;
    }

    // 2. Pay minimums & roll over freed minimums
    let availableExtra = Math.max(0, extraMonthly);
    for (const d of working) {
      if (d.remaining <= 0) {
        availableExtra += d.minPayment;
        continue;
      }
      const payment = Math.min(d.remaining, d.minPayment);
      d.remaining -= payment;
      totalPaid += payment;

      if (d.remaining <= 0.01) {
        const leftover = d.minPayment - payment;
        d.remaining = 0;
        if (!d.paidOff) {
          d.paidOff = true;
          payoffOrder.push({ debtId: d.id, name: d.name, paidOffMonth: month });
        }
        if (leftover > 0) availableExtra += leftover;
      }
    }

    // 3. Apply extra according to strategy
    const activeDebts = working.filter((d) => d.remaining > 0.01);
    activeDebts.sort((a, b) => {
      if (strategy === "avalanche") {
        if (b.apr !== a.apr) return b.apr - a.apr;
        return a.remaining - b.remaining;
      }
      if (a.remaining !== b.remaining) return a.remaining - b.remaining;
      return b.apr - a.apr;
    });

    for (const target of activeDebts) {
      if (availableExtra <= 0.01) break;
      const extraPay = Math.min(target.remaining, availableExtra);
      target.remaining -= extraPay;
      availableExtra -= extraPay;
      totalPaid += extraPay;

      if (target.remaining <= 0.01) {
        target.remaining = 0;
        if (!target.paidOff) {
          target.paidOff = true;
          payoffOrder.push({
            debtId: target.id,
            name: target.name,
            paidOffMonth: month,
          });
        }
      }
    }

    const totalRem = working.reduce((s, d) => s + d.remaining, 0);
    monthlyBalances.push(Number(totalRem.toFixed(2)));
  }

  return {
    months: month,
    totalInterest: Number(totalInterest.toFixed(2)),
    totalPaid: Number(totalPaid.toFixed(2)),
    payoffOrder,
    monthlyBalances,
  };
}

export function comparePayoffPlans(
  debts: Debt[],
  extraMonthly: number,
  strategy: PayoffStrategy
): ComparisonResult {
  const baseline = runSingleSimulation(debts, 0, strategy);
  const accelerated = runSingleSimulation(debts, extraMonthly, strategy);

  const maxLen = Math.max(
    baseline.monthlyBalances.length,
    accelerated.monthlyBalances.length
  );

  const step = maxLen > 36 ? Math.ceil(maxLen / 24) : 1;
  const chartData: PayoffMonthPoint[] = [];

  for (let i = 0; i < maxLen; i += step) {
    chartData.push({
      month: i,
      label: i === 0 ? "İndi" : `${i}-ci ay`,
      baselineBalance: baseline.monthlyBalances[i] ?? 0,
      acceleratedBalance: accelerated.monthlyBalances[i] ?? 0,
    });
  }

  if (chartData[chartData.length - 1]?.month !== maxLen - 1) {
    const lastIdx = maxLen - 1;
    chartData.push({
      month: lastIdx,
      label: `${lastIdx}-ci ay`,
      baselineBalance: baseline.monthlyBalances[lastIdx] ?? 0,
      acceleratedBalance: accelerated.monthlyBalances[lastIdx] ?? 0,
    });
  }

  return {
    baseline,
    accelerated,
    monthsSaved: Math.max(0, baseline.months - accelerated.months),
    interestSaved: Number(
      Math.max(0, baseline.totalInterest - accelerated.totalInterest).toFixed(2)
    ),
    chartData,
  };
}

export function parseBankCsv(csvText: string): Transaction[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const delimiter = lines[0].includes(";") ? ";" : ",";
  const splitLine = (line: string) =>
    line.split(delimiter).map((cell) => cell.trim().replace(/^"|"$/g, ""));

  const firstCells = splitLine(lines[0]).map((c) => c.toLowerCase());
  const hasHeader = firstCells.some(
    (c) =>
      c.includes("tarix") ||
      c.includes("date") ||
      c.includes("məbləğ") ||
      c.includes("mebleg") ||
      c.includes("amount")
  );

  const startIndex = hasHeader ? 1 : 0;
  const results: Transaction[] = [];

  for (let i = startIndex; i < lines.length; i++) {
    const cols = splitLine(lines[i]);
    if (cols.length < 2) continue;

    let date = new Date().toISOString().slice(0, 10);
    let merchant = "Naməlum əməliyyat";
    let category = "Digər";
    let amount = 0;

    if (cols.length >= 4) {
      date = cols[0] || date;
      merchant = cols[1] || merchant;
      category = cols[2] || category;
      amount = parseFloat(cols[3].replace(",", ".").replace(/[^\d.-]/g, ""));
    } else if (cols.length === 3) {
      date = cols[0] || date;
      merchant = cols[1] || merchant;
      amount = parseFloat(cols[2].replace(",", ".").replace(/[^\d.-]/g, ""));
    } else {
      merchant = cols[0] || merchant;
      amount = parseFloat(cols[1].replace(",", ".").replace(/[^\d.-]/g, ""));
    }

    if (Number.isFinite(amount) && Math.abs(amount) > 0) {
      const autoCat =
        !category || category === "Digər"
          ? detectCategoryAz(merchant) || "Digər"
          : category;
      results.push({
        id: `csv-${Date.now()}-${i}`,
        date,
        merchant,
        category: autoCat,
        amount: Number(Math.abs(amount).toFixed(2)),
      });
    }
  }

  return results;
}

export function detectCategoryAz(merchant: string): string | null {
  const m = merchant.toLowerCase();
  if (!m.trim()) return null;

  const rules: Array<[string, string[]]> = [
    [
      "Market",
      [
        "bravo",
        "araz",
        "bazarstore",
        "neptun",
        "rahat",
        "oba",
        "al market",
        "spar",
        "bolmart",
        "grandmart",
        "supermarket",
        "market",
        "fresco",
      ],
    ],
    [
      "Yemək",
      [
        "wolt",
        "bolt food",
        "mado",
        "mcdonald",
        "kfc",
        "burger",
        "fryday",
        "papa john",
        "domino",
        "dönər",
        "doner",
        "restoran",
        "pizza",
        "sushi",
      ],
    ],
    [
      "Kafe",
      [
        "coffee",
        "starbucks",
        "coffeeshop",
        "gloria",
        "second cup",
        "kafe",
        "cafe",
        "moffie",
        "entree",
        "paul",
        "barista",
      ],
    ],
    [
      "Nəqliyyat",
      [
        "bolt",
        "uber",
        "yango",
        "bakıkart",
        "bakikart",
        "metro",
        "taksi",
        "taxi",
        "189",
        "avtobus",
        "parking",
      ],
    ],
    [
      "Yanacaq",
      ["azpetrol", "socar", "lukoil", "ist petrol", "ydm", "benzin", "yanacaq"],
    ],
    [
      "Sağlamlıq",
      [
        "zeytun",
        "aptek",
        "referans",
        "klinika",
        "hospital",
        "med",
        "həkim",
        "hekim",
        "stomat",
      ],
    ],
    [
      "Alış-veriş",
      [
        "trendyol",
        "kontakt",
        "irshad",
        "irşad",
        "baku electronics",
        "zara",
        "waikiki",
        "temu",
        "aliexpress",
        "amazon",
        "bershka",
        "mango",
        "umico",
      ],
    ],
    [
      "Əyləncə",
      [
        "cinemaplus",
        "park cinema",
        "netflix",
        "spotify",
        "playstation",
        "steam",
        "youtube",
        "iticket",
      ],
    ],
    [
      "Rabitə",
      [
        "azercell",
        "bakcell",
        "nar",
        "aztelekom",
        "citynet",
        "katv",
        "azərişıq",
        "azerisiq",
        "azəriqaz",
        "azərsu",
      ],
    ],
  ];

  for (const [cat, keywords] of rules) {
    if (keywords.some((kw) => m.includes(kw))) return cat;
  }
  return null;
}

export interface RefinanceResult {
  currentMonths: number;
  newMonths: number;
  currentTotalInterest: number;
  newTotalInterest: number;
  interestSaved: number;
  monthsSaved: number;
}

export function calculateRefinanceSavings(
  balance: number,
  currentApr: number,
  minPayment: number,
  newApr: number
): RefinanceResult {
  const simulateOne = (apr: number) => {
    let rem = Math.max(0, balance);
    let months = 0;
    let totalInterest = 0;
    const rate = apr > 0 ? apr / 100 / 12 : 0;
    const safeMin = Math.max(minPayment, rem * rate + 1);
    while (rem > 0.01 && months < 240) {
      months += 1;
      const interest = rem * rate;
      totalInterest += interest;
      rem += interest;
      const pay = Math.min(rem, safeMin);
      rem -= pay;
    }
    return { months, totalInterest: Number(totalInterest.toFixed(2)) };
  };

  const curr = simulateOne(currentApr);
  const next = simulateOne(newApr);
  return {
    currentMonths: curr.months,
    newMonths: next.months,
    currentTotalInterest: curr.totalInterest,
    newTotalInterest: next.totalInterest,
    interestSaved: Number(
      Math.max(0, curr.totalInterest - next.totalInterest).toFixed(2)
    ),
    monthsSaved: Math.max(0, curr.months - next.months),
  };
}

export function exportRowsToCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const escape = (val: string | number) => {
    const str = String(val ?? "");
    return /[",;\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const csv = [
    headers.map(escape).join(","),
    ...rows.map((r) => r.map(escape).join(",")),
  ].join("\n");
  // UTF-8 BOM so Microsoft Excel renders Azerbaijani letters (ə, ş, ç, ğ, ü, ö, ı) cleanly
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function generateSampleCsv(): string {
  return [
    "Tarix,Açıqlama,Kateqoriya,Məbləğ",
    "2026-12-01,Bravo Supermarket,Market,23.40",
    "2026-12-02,Wolt Çatdırılma,Yemək,14.20",
    "2026-12-03,Azpetrol YDM,Yanacaq,41.60",
    "2026-12-04,Coffee Moffie,Kafe,6.50",
    "2026-12-05,Araz Supermarket,Market,18.75",
    "2026-12-06,Bolt Taksi,Nəqliyyat,5.30",
    "2026-12-08,Kontakt Home Aksesuar,Alış-veriş,32.10",
    "2026-12-10,Bakcell Balans,Rabitə,11.20",
  ].join("\n");
}
