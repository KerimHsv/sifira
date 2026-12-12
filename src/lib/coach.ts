import {
  calculateTotalRoundUps,
  comparePayoffPlans,
  formatAZN,
  getDaysUntilRenewal,
  getSubscriptionMonthlyAZN,
  getSubscriptionYearlyAZN,
} from "./finance";
import { Debt, PayoffStrategy, Subscription, Transaction } from "./types";

export interface CoachContext {
  debts: Debt[];
  transactions: Transaction[];
  subscriptions: Subscription[];
  roundUpStep: number;
  extraMonthly: number;
  strategy: PayoffStrategy;
  tone?: "serious" | "roast";
}

function generateRoastReply(question: string, ctx: CoachContext): string {
  const { debts, transactions, subscriptions } = ctx;
  const totalDebt = debts.reduce((s, d) => s + d.balance, 0);
  const highestApr = [...debts].sort((a, b) => b.apr - a.apr)[0];
  const activeSubs = subscriptions.filter((s) => s.status === "active");
  const activeSubsMonthly = activeSubs.reduce(
    (sum, s) => sum + getSubscriptionMonthlyAZN(s),
    0
  );
  const funSpent = transactions
    .filter((t) =>
      ["Kafe", "Yemək", "Əyləncə", "Alış-veriş"].includes(t.category)
    )
    .reduce((s, t) => s + t.amount, 0);

  const q = question.toLowerCase();

  if (q.includes("abunə") || q.includes("abune") || q.includes("plan")) {
    if (activeSubs.length === 0) {
      return "Vay be, heç aktiv abunəliyin yoxdur! Səni danlamağa bəhanə tapa bilmədim, əla gedirsən 👏";
    }
    const priciest = [...activeSubs].sort(
      (a, b) => getSubscriptionMonthlyAZN(b) - getSubscriptionMonthlyAZN(a)
    )[0];
    return [
      `🔥 **Düzünü deyim?** Hər ay **${activeSubs.length} abunəliyə ${formatAZN(activeSubsMonthly)}** uçur (ildə **${formatAZN(activeSubsMonthly * 12)}**)!`,
      `• Təkcə **${priciest.name}** cibindən ayda **${formatAZN(getSubscriptionMonthlyAZN(priciest))}** çəkir — həqiqətən hər gün işlədirsən, yoxsa sadəcə kartda qalıb? 👀`,
      `• Bu gün 1 dənəsini **Dayandır** bas, banka faiz ödəməkdənsə pul öz cibində qalsın!`,
    ].join("\n");
  }

  if (totalDebt <= 0) {
    return "Borcun 0 ₼-dır! 🔥 Səni danlamaq mümkün deyil — artıq təcili fondu böyütməyə və hədəflərinə fokslanmağa başla!";
  }

  return [
    `🔥 **Gəl açıq danışaq:**`,
    funSpent > 20
      ? `• Kafe, yemək çatdırılması və alış-verişə **${formatAZN(funSpent)}** xərcləmisən, amma kənarda **${highestApr?.name || "kredit"} (${highestApr?.apr || 0}% faiz!)** səni gözləyir 😂`
      : `• Xərclərin pis deyil, amma **${formatAZN(totalDebt)}** borc öz-özünə əriməyəcək!`,
    activeSubsMonthly > 30
      ? `• Üstəlik abunəliklərə ayda **${formatAZN(activeSubsMonthly)}** gedir. Yarısını həqiqətən açmırsan, düz demirəm?`
      : "",
    "",
    `💡 **İndi et:** Bu həftə kofeni evdə dəmlə, 1 artıq abunəliyi dayandır və **${highestApr?.name}** borcuna +50 ₼ vur — banka hədiyyə vermə!`,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * 100% local, zero-API-key Azerbaijani financial coach engine.
 * Supports both Serious Advisor mode and Cleo-style Roast Mode!
 */
export function generateLocalCoachReply(
  question: string,
  ctx: CoachContext
): string {
  if (ctx.tone === "roast") {
    return generateRoastReply(question, ctx);
  }
  const q = question.toLowerCase();
  const {
    debts,
    transactions,
    subscriptions,
    roundUpStep,
    extraMonthly,
    strategy,
  } = ctx;

  const activeSubs = subscriptions.filter((s) => s.status === "active");
  const redirectedSubs = subscriptions.filter(
    (s) => s.status === "redirected_to_debt"
  );
  const activeSubsMonthly = activeSubs.reduce(
    (sum, s) => sum + getSubscriptionMonthlyAZN(s),
    0
  );
  const activeSubsYearly = activeSubs.reduce(
    (sum, s) => sum + getSubscriptionYearlyAZN(s),
    0
  );
  const redirectedSubsMonthly = redirectedSubs.reduce(
    (sum, s) => sum + getSubscriptionMonthlyAZN(s),
    0
  );

  // 0. Subscriptions analysis
  if (
    q.includes("abunə") ||
    q.includes("abune") ||
    q.includes("abone") ||
    q.includes("plan") ||
    q.includes("netflix") ||
    q.includes("spotify") ||
    q.includes("chatgpt")
  ) {
    if (subscriptions.length === 0) {
      return "Hazırda qeyd edilmiş abunəliyiniz yoxdur. **Abunəliklər** bölməsindən Netflix, Spotify, ChatGPT, mobil tarif və s. əlavə etsəniz, aylıq/illik xərcinizi və hansıların yenilənməyə yaxın olduğunu hesablayaram.";
    }

    const sortedActive = [...activeSubs].sort(
      (a, b) => getSubscriptionMonthlyAZN(b) - getSubscriptionMonthlyAZN(a)
    );
    const priciest = sortedActive[0];
    const upcomingSoon = activeSubs
      .map((s) => ({ sub: s, days: getDaysUntilRenewal(s.nextBillingDate) }))
      .filter((x) => x.days >= 0 && x.days <= 5)
      .sort((a, b) => a.days - b.days);

    const roundUpTotal = calculateTotalRoundUps(transactions, roundUpStep);
    const currentExtra = extraMonthly + roundUpTotal + redirectedSubsMonthly;
    let extraImpactLine = "";
    if (priciest && debts.length > 0) {
      const priciestMonthly = getSubscriptionMonthlyAZN(priciest);
      const before = comparePayoffPlans(debts, currentExtra, strategy);
      const after = comparePayoffPlans(
        debts,
        currentExtra + priciestMonthly,
        strategy
      );
      const extraInterestSaved = Number(
        Math.max(
          0,
          before.accelerated.totalInterest - after.accelerated.totalInterest
        ).toFixed(2)
      );
      const extraMonthsSaved = Math.max(
        0,
        before.accelerated.months - after.accelerated.months
      );
      extraImpactLine = `💡 **Ən bahalı abunəliyiniz:** **${priciest.name} (${priciest.planName})** — ayda **${formatAZN(priciestMonthly)}**. Onu dayandırsanız, əlavə **${formatAZN(extraInterestSaved)}** faiz və **${extraMonthsSaved} ay** qazana bilərsiniz!`;
    }

    return [
      `📱 **Abunəlik Analiziniz:**`,
      `• Aktiv abunəliklər: **${activeSubs.length} ədəd** — ayda **${formatAZN(activeSubsMonthly)}** (ildə **${formatAZN(activeSubsYearly)}**) xərcləyirsiniz.`,
      redirectedSubs.length > 0
        ? `• Dayandırılmış abunəliklər: **${redirectedSubs.length} ədəd** → ayda **+${formatAZN(redirectedSubsMonthly)}** qənaət edirsiniz! 🎉`
        : "",
      upcomingSoon.length > 0
        ? `⏰ **Yaxınlaşan yenilənmə:** ${upcomingSoon
            .map(
              (u) =>
                `**${u.sub.name}** (${
                  u.days === 0 ? "bu gün" : `${u.days} gün qaldı`
                } — ${formatAZN(getSubscriptionMonthlyAZN(u.sub))})`
            )
            .join(", ")}.`
        : "✅ Yaxın 5 gün ərzində yenilənəcək abunəliyiniz yoxdur.",
      extraImpactLine,
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (debts.length === 0) {
    return "Hazırda aktiv borcunuz qeyd olunmayıb! 🎉 Borclarım bölməsindən kredit və ya taksit hesablarınızı əlavə etsəniz, sizə dəqiq bağlama planı və faiz qənaəti hesablayaram.";
  }

  const totalDebt = debts.reduce((s, d) => s + d.balance, 0);
  const totalMin = debts.reduce((s, d) => s + d.minPayment, 0);
  const roundUpTotal = calculateTotalRoundUps(transactions, roundUpStep);
  const totalBoost = extraMonthly + roundUpTotal + redirectedSubsMonthly;

  const highestAprDebt = [...debts].sort((a, b) => b.apr - a.apr)[0];
  const smallestDebt = [...debts].sort((a, b) => a.balance - b.balance)[0];

  const avalanchePlan = comparePayoffPlans(debts, totalBoost, "avalanche");
  const snowballPlan = comparePayoffPlans(debts, totalBoost, "snowball");

  const catTotals: Record<string, number> = {};
  for (const tx of transactions) {
    catTotals[tx.category] = (catTotals[tx.category] || 0) + tx.amount;
  }
  const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  const totalSpent = transactions.reduce((s, t) => s + t.amount, 0);

  // 1. Which debt to pay first?
  if (
    q.includes("hansı") ||
    q.includes("hansi") ||
    q.includes("əvvəl") ||
    q.includes("evvel") ||
    q.includes("birinci") ||
    q.includes("bağla") ||
    q.includes("bagla")
  ) {
    const monthlyInterest =
      (highestAprDebt.balance * (highestAprDebt.apr / 100)) / 12;
    return [
      `📊 **Ən sərfəli ilk hədəf:** **${highestAprDebt.name}** (${highestAprDebt.bank})`,
      `• Qalıq borc: **${formatAZN(highestAprDebt.balance)}** | İllik faiz: **${highestAprDebt.apr}%**`,
      `• Bu kredit təkcə faizə görə ayda təxminən **${formatAZN(monthlyInterest)}** əlavə yük yaradır.`,
      "",
      smallestDebt.id !== highestAprDebt.id
        ? `💡 **Alternativ (psixoloji sürət üçün):** Əgər tez nəticə görmək istəyirsinizsə, ən kiçik borcunuz olan **${smallestDebt.name}** (${formatAZN(smallestDebt.balance)}) ilk bağlana bilər.`
        : `🎯 Sevindirici xəbər: Bu həm ən yüksək faizli, həm də ən kiçik borcunuzdur — bütün əlavə ödənişləri dərhal buraya yönəldin!`,
      "",
      `⚡ **0% faizli taksitlərə** (əgər varsa) yalnız minimum ödəniş edin, artıq pulu faizli kreditə verin.`,
    ].join("\n");
  }

  // 2. Spending / savings advice
  if (
    q.includes("qənaət") ||
    q.includes("qenaet") ||
    q.includes("xərc") ||
    q.includes("xerc") ||
    q.includes("hara") ||
    q.includes("büdcə") ||
    q.includes("budce")
  ) {
    if (sortedCats.length === 0 && activeSubs.length === 0) {
      return "Xərclərinizi analiz etmək üçün 'Yuvarlaqlaşdırma' bölməsindən əməliyyat əlavə edin və ya bank CSV çıxarışınızı yükləyin.";
    }
    const top1 = sortedCats[0];
    const top2 = sortedCats[1];
    const nonEssential = sortedCats.filter(([cat]) =>
      ["Kafe", "Yemək", "Əyləncə", "Alış-veriş"].includes(cat)
    );
    const nonEssentialSum = nonEssential.reduce((s, [, v]) => s + v, 0);
    const cut20 = Number((nonEssentialSum * 0.2).toFixed(2));

    return [
      `🧾 **Xərc Analiziniz (Ümumi əməliyyatlar: ${formatAZN(totalSpent)}):**`,
      top1 ? `1. Ən böyük kateqoriya: **${top1[0]}** — **${formatAZN(top1[1])}**` : "",
      top2 ? `2. İkinci yerdə: **${top2[0]}** — **${formatAZN(top2[1])}**` : "",
      activeSubsMonthly > 0
        ? `3. Aktiv abunəliklər: **${formatAZN(activeSubsMonthly)}/ay** (ildə **${formatAZN(activeSubsYearly)}**)`
        : "",
      "",
      nonEssentialSum > 0
        ? `✂️ **Qənaət fürsəti:** Kafe, çatdırılma, əyləncə və alış-verişə **${formatAZN(nonEssentialSum)}** xərcləmisiniz. Bunları cəmi **20%** azaltsanız, borca əlavə **+${formatAZN(cut20)}** yönəldə bilərsiniz!`
        : `✅ Gündəlik xərcləriniz nəzarətdədir. İstifadə etmədiyiniz abunəlikləri dayandırmaq ən sürətli qənaət yoludur.`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  // 3. Highest-APR vs Smallest-debt comparison
  if (
    q.includes("uçqun") ||
    q.includes("ucqun") ||
    q.includes("qar") ||
    q.includes("metod") ||
    q.includes("strategiya") ||
    q.includes("baha") ||
    q.includes("kiçik") ||
    q.includes("kicik") ||
    q.includes("avalanche") ||
    q.includes("snowball")
  ) {
    const diffInterest = Number(
      (
        snowballPlan.accelerated.totalInterest -
        avalanchePlan.accelerated.totalInterest
      ).toFixed(2)
    );
    return [
      `⚖️ **2 Üsulun Müqayisəsi:**`,
      `• **Əvvəl ən baha faizli borc:** ${avalanchePlan.accelerated.months} ay | Banka ödənilən faiz: **${formatAZN(avalanchePlan.accelerated.totalInterest)}**`,
      `• **Əvvəl ən kiçik borc:** ${snowballPlan.accelerated.months} ay | Banka ödənilən faiz: **${formatAZN(snowballPlan.accelerated.totalInterest)}**`,
      "",
      diffInterest > 5
        ? `🏆 **Tövsiyə:** **Ən baha faizli borcdan başlasanız**, cibinizdə **${formatAZN(diffInterest)}** daha çox pul qalar.`
        : `🤝 İki üsul arasında fərq çox azdır (**${formatAZN(Math.abs(diffInterest))}**). Tez nəticə görmək üçün **ən kiçik borcdan** başlaya bilərsiniz.`,
    ].join("\n");
  }

  // 4. Round-up impact
  if (
    q.includes("yuvarlaq") ||
    q.includes("xırda") ||
    q.includes("xirda") ||
    q.includes("qəpik") ||
    q.includes("qepik")
  ) {
    const step5 = calculateTotalRoundUps(transactions, 5);
    const step10 = calculateTotalRoundUps(transactions, 10);
    const planWithCurrent = comparePayoffPlans(debts, totalBoost, strategy);
    return [
      `🪙 **AZN Yuvarlaqlaşdırma Təsiri:**`,
      `• Hazırkı **${roundUpStep} ₼** pilləsi ilə son əməliyyatlarınızdan **${formatAZN(roundUpTotal)}** yığılıb.`,
      `• **5 ₼** pilləsində bu məbləğ **${formatAZN(step5)}**, **10 ₼** pilləsində isə **${formatAZN(step10)}** olur.`,
      `• Hazırkı planınızla **${planWithCurrent.monthsSaved} ay** daha tez borcdan azad olur və **${formatAZN(planWithCurrent.interestSaved)}** faizə qənaət edirsiniz!`,
    ].join("\n");
  }

  // Default comprehensive summary
  const activePlan = strategy === "avalanche" ? avalanchePlan : snowballPlan;
  return [
    `👋 **Sifira Maliyyə Xülasəniz:**`,
    `• Ümumi borc: **${formatAZN(totalDebt)}** (${debts.length} hesab) | Aylıq min. ödəniş: **${formatAZN(totalMin)}**`,
    activeSubs.length > 0
      ? `• Aktiv abunəliklər: **${activeSubs.length} ədəd** — ayda **${formatAZN(activeSubsMonthly)}** (ildə ${formatAZN(activeSubsYearly)})`
      : "",
    `• Hazırkı **${strategy === "avalanche" ? "Uçqun" : "Qar topu"}** planı ilə borcunuz **${activePlan.accelerated.months} aya** sıfırlanacaq (qənaət: **${formatAZN(activePlan.interestSaved)}** faiz və **${activePlan.monthsSaved} ay**).`,
    `• İlk fokuslanmalı olduğunuz borc: **${highestAprDebt.name}** (${highestAprDebt.apr}% illik).`,
    "",
    `Soruşa bilərsiniz: *"Abunəliklərimdə nə qədər pul gedir?"*, *"Hansı borcumu əvvəl bağlamalıyam?"* və ya *"Xərclərimdə haradan qənaət edim?"*`,
  ]
    .filter(Boolean)
    .join("\n");
}
