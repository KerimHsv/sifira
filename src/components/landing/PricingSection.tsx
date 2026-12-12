import Link from "next/link";
import { Check, Crown, Lock, Sparkles } from "lucide-react";

export default function PricingSection() {
  return (
    <section
      id="pricing"
      className="relative border-t border-[#e6e4dd] bg-[#f7f6f2] py-20 text-[#111315] sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0f5132]/25 bg-[#eef6f1] px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-[#0f5132]"
          >
            <Sparkles className="h-3.5 w-3.5" />14 gün pulsuz sınaq · Kart tələb
            etmir · 0 reklam
          </span>
          <h2
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              letterSpacing: "-0.025em",
            }}
            className="mt-4 text-3xl font-bold text-[#111315] sm:text-4xl"
          >
            Sadə, şəffaf{" "}
            <em
              style={{
                fontFamily: "'Instrument Serif', Georgia, serif",
                fontStyle: "italic",
                fontWeight: 400,
              }}
              className="text-[#0f5132]"
            >
              qiymətlər
            </em>
          </h2>
          <p className="mt-3 text-sm text-[#57534e] sm:text-base">
            Pulsuz planda 4 borca qədər reklamsız başla, 14 gün bütün Pro
            funksiyaları kartsız pulsuz sına.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Free Plan */}
          <div className="flex flex-col justify-between rounded-[26px] border border-[#e6e4dd] bg-white p-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#57534e]">
                Pulsuz Plan
              </span>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-[#111315]">0 ₼</span>
                <span className="text-xs text-[#78716c]">/ həmişə</span>
              </div>
              <p className="mt-2 text-xs text-[#57534e]">
                Borclarını siyahılayıb başlamaq üçün.
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-[#44403c]">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#0f5132]" />
                  Maks. 4 borc və 5 abunəlik (0 reklam)
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#0f5132]" />
                  Əllə xərc + gündə 3 AI sual (Danla Məni daxil!)
                </li>
                <li className="flex items-center gap-2.5 text-[#78716c]">
                  <Lock className="h-4 w-4 shrink-0 text-[#78716c]" />
                  Statistikalar, Avto-Kart, Telegram Bot bağlıdır
                </li>
                <li className="flex items-center gap-2.5 text-[#78716c]">
                  <Lock className="h-4 w-4 shrink-0 text-[#78716c]" />
                  Aylıq PDF, Excel və Ailə (2 nəfər) bağlıdır
                </li>
              </ul>
            </div>

            <Link
              href="/register"
              className="mt-8 inline-flex w-full items-center justify-center rounded-xl border border-[#dcd9cf] bg-[#f2f0ea] py-3 text-xs font-semibold text-[#111315] transition hover:bg-[#eceae3]"
            >
              Pulsuz başla
            </Link>
          </div>

          {/* Monthly Premium — 4.99 AZN */}
          <div className="relative flex flex-col justify-between rounded-[26px] border border-[#0f5132]/40 bg-gradient-to-b from-[#eef6f1] to-white p-6 shadow-xl shadow-[#0f5132]/10">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#0f5132]">
                  Aylıq Premium
                </span>
                <span className="rounded-full bg-[#dff0e7] px-2.5 py-0.5 text-[11px] font-bold text-[#0f5132]">
                  14 gün pulsuz sınaq
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-[#111315]">
                  4.99 ₼
                </span>
                <span className="text-xs text-[#57534e]">/ ay</span>
              </div>
              <p className="mt-2 text-xs text-[#44403c]">
                Bir kofe qiymətinə bütün statistikalar və 0 reklam.
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-[#1c1917]">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#0f5132]" />
                  <strong>0 reklam</strong> + Limitsiz borc &amp; abunəlik
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#0f5132]" />
                  Statistikalar, qrafiklər &amp; Aylıq PDF hesabat
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#0f5132]" />
                  Avto-Kart (Apple Pay/SMS/PDF) + Telegram Bot
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#0f5132]" />
                  Alsam Nə Olar?, Danla Məni AI + Ailə (2 nəfər)
                </li>
              </ul>
            </div>

            <Link
              href="/register"
              className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-[#0f5132] py-3 text-xs font-bold text-white transition hover:bg-[#0b3d26]"
            >
              14 gün pulsuz sınağa başla
            </Link>
          </div>

          {/* Lifetime — 49.99 AZN */}
          <div className="flex flex-col justify-between rounded-[26px] border border-[#d97706]/40 bg-gradient-to-b from-[#fef9ee] to-white p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#b45309]">
                  <Crown className="h-3.5 w-3.5" />
                  Ömürlük Pro
                </span>
                <span className="rounded-full bg-[#fef3c7] px-2.5 py-0.5 text-[11px] font-bold text-[#92400e]">
                  Ən sərfəli
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-[#111315]">
                  49.99 ₼
                </span>
                <span className="text-xs text-[#92400e]">/ birdəfəlik</span>
              </div>
              <p className="mt-2 text-xs text-[#44403c]">
                1 dəfə ödə, ömür boyu işlət — aylıq ödəniş yoxdur.
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-[#1c1917]">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#b45309]" />
                  <strong>Ömürlük 0 reklam</strong>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#b45309]" />
                  Bütün statistikalar, qrafiklər və AI
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#b45309]" />
                  Gələcəkdəki bütün yeniliklər daxil
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#b45309]" />
                  Kartdan avtomatik çıxılma yoxdur
                </li>
              </ul>
            </div>

            <Link
              href="/register"
              className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-[#111315] py-3 text-xs font-bold text-white transition hover:bg-[#27272a]"
            >
              Ömürlük planı seç (49.99 ₼)
            </Link>
          </div>
        </div>

        <p className="mx-auto mt-6 max-w-3xl text-center text-xs leading-relaxed text-[#78716c]">
          <strong>Şəffaf yenilənmə şərtləri:</strong> Bütün qiymətlər AZN ilə və
          vergilər daxil göstərilib. 14 günlük sınaq kartsızdır. Aylıq plan
          istənilən vaxt 1 kliklə ləğv olunur, Ömürlük planda təkrar çıxılma
          yoxdur.{" "}
          <Link href="/refund" className="font-semibold text-[#0f5132] hover:underline">
            7 iş günü geri ödəniş qaydaları →
          </Link>
        </p>
      </div>
    </section>
  );
}
