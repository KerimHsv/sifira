import { Debt, Subscription, Transaction } from "./types";
import { formatAZN, getSubscriptionMonthlyAZN } from "./finance";
import { DebtFreeDateResult, HealthScoreResult } from "./insights";

interface PdfReportInput {
  userName?: string;
  partnerName?: string;
  monthlyIncome: number;
  debts: Debt[];
  subscriptions: Subscription[];
  transactions: Transaction[];
  health: HealthScoreResult;
  debtFree: DebtFreeDateResult;
  interestSaved: number;
  monthsSaved: number;
}

function escHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Opens a crisp print-ready Azerbaijani Monthly Financial PDF Report
 * (users save directly as PDF via browser Print -> Save as PDF, 0 AZN server cost).
 */
export function openMonthlyPdfReport(data: PdfReportInput): void {
  const totalDebt = data.debts.reduce((s, d) => s + d.balance, 0);
  const totalMin = data.debts.reduce((s, d) => s + d.minPayment, 0);
  const activeSubs = data.subscriptions.filter((s) => s.status === "active");
  const totalSubs = activeSubs.reduce(
    (s, sub) => s + getSubscriptionMonthlyAZN(sub),
    0
  );
  const totalSpent = data.transactions.reduce((s, t) => s + t.amount, 0);

  const monthLabel = new Intl.DateTimeFormat("az-AZ", {
    month: "long",
    year: "numeric",
  }).format(new Date());

  const debtRows = data.debts
    .map(
      (d) => `
      <tr>
        <td>${escHtml(d.name)}</td>
        <td>${escHtml(d.bank)}</td>
        <td style="text-align:right">${d.apr}%</td>
        <td style="text-align:right">${formatAZN(d.minPayment)}</td>
        <td style="text-align:right;font-weight:700">${formatAZN(d.balance)}</td>
      </tr>`
    )
    .join("");

  const subRows = activeSubs
    .map(
      (s) => `
      <tr>
        <td>${escHtml(s.name)}</td>
        <td>${escHtml(s.planName)}</td>
        <td>${escHtml(s.nextBillingDate)}</td>
        <td style="text-align:right;font-weight:700">${formatAZN(getSubscriptionMonthlyAZN(s))}/ay</td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="az">
<head>
  <meta charset="utf-8" />
  <title>Sifira — Aylıq Maliyyə Hesabatı (${escHtml(monthLabel)})</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 32px; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #10b981; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 24px; font-weight: 800; color: #059669; letter-spacing: -0.02em; }
    .sub { font-size: 12px; color: #64748b; margin-top: 4px; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
    .card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; background: #f8fafc; }
    .card-label { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.04em; }
    .card-val { font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 4px; }
    h2 { font-size: 15px; margin: 24px 0 10px; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; text-align: left; }
    th { background: #f1f5f9; font-weight: 700; color: #334155; }
    .tip-box { margin-top: 24px; padding: 14px 16px; border-radius: 12px; background: #ecfdf5; border: 1px solid #a7f3d0; font-size: 12px; color: #065f46; }
    .footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; display: flex; justify-content: space-between; }
    @media print { body { padding: 16px; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">Sifira · Aylıq Maliyyə Hesabatı</div>
      <div class="sub">${escHtml(data.userName || "Sifira İstifadəçisi")}${data.partnerName ? ` & ${escHtml(data.partnerName)} (Ailə Hesabı)` : ""} · ${escHtml(monthLabel)}</div>
    </div>
    <button class="no-print" onclick="window.print()" style="background:#10b981;color:#fff;border:none;padding:10px 18px;border-radius:10px;font-weight:700;cursor:pointer;">PDF kimi saxla / Çap et</button>
  </div>

  <div class="grid">
    <div class="card">
      <div class="card-label">Cəmi Borc</div>
      <div class="card-val">${formatAZN(totalDebt)}</div>
    </div>
    <div class="card">
      <div class="card-label">Tam Borcsuz Gün</div>
      <div class="card-val">${escHtml(data.debtFree.formattedDate)}</div>
    </div>
    <div class="card">
      <div class="card-label">Sağlamlıq Balı</div>
      <div class="card-val">${data.health.score} / 100 (${escHtml(data.health.tier)})</div>
    </div>
    <div class="card">
      <div class="card-label">Faiz Qənaətin</div>
      <div class="card-val">${formatAZN(data.interestSaved)} (${data.monthsSaved} ay tez)</div>
    </div>
  </div>

  <h2>1. Aktiv Kredit və Taksitlər (${data.debts.length})</h2>
  <table>
    <thead><tr><th>Borcun adı</th><th>Bank</th><th style="text-align:right">Faiz</th><th style="text-align:right">Aylıq min.</th><th style="text-align:right">Qalıq</th></tr></thead>
    <tbody>${debtRows || '<tr><td colspan="5">Borc qeyd edilməyib.</td></tr>'}</tbody>
  </table>

  <h2>2. Aktiv Abunəliklər (${activeSubs.length} · ${formatAZN(totalSubs)}/ay)</h2>
  <table>
    <thead><tr><th>Xidmət</th><th>Plan</th><th>Növbəti çıxım</th><th style="text-align:right">Aylıq</th></tr></thead>
    <tbody>${subRows || '<tr><td colspan="4">Aktiv abunəlik yoxdur.</td></tr>'}</tbody>
  </table>

  <div class="tip-box">
    <strong>Gələn ay üçün əsas xülasə:</strong> Aylıq gəlirin ${formatAZN(data.monthlyIncome)}, məcburi borc ödənişlərin ${formatAZN(totalMin)}, aktiv abunəliklərin ${formatAZN(totalSubs)}, qeyd edilən cari xərclərin ${formatAZN(totalSpent)}.
    ${data.health.tips[0] ? `<br/><strong>Növbəti addım (${escHtml(data.health.tips[0].boost)}):</strong> ${escHtml(data.health.tips[0].text)}` : ""}
  </div>

  <div class="footer">
    <span>Sifira · Borclarını Sıfıra Endir (sifira.az)</span>
    <span>Məlumat xarakterlidir, rəsmi bank məsləhəti deyil.</span>
  </div>
</body>
</html>`;

  const win = window.open("", "_blank", "width=920,height=780");
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
}
