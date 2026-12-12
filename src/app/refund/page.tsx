import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";

export const metadata = {
  title: "Ləğv və Geri Ödəniş Qaydaları — Sifira",
  description:
    "AR 'Elektron ticarət haqqında' Qanununun 9-cu maddəsi və 'İstehlakçıların hüquqlarının müdafiəsi haqqında' Qanuna uyğun abunəlik ləğvi və geri ödəniş qaydaları.",
};

export default function RefundPage() {
  return (
    <div className="min-h-screen bg-[#f7f6f2] text-[#111315]">
      <header className="border-b border-[#e6e4dd] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#111315] transition hover:text-[#0f5132]"
          >
            <ArrowLeft className="h-4 w-4" />
            Ana səhifəyə qayıt
          </Link>
          <Link
            href="/app"
            className="rounded-full bg-[#0f5132] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0b3d26]"
          >
            Tətbiqi aç
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#0f5132]/25 bg-[#eef6f1] px-3 py-1 text-xs font-semibold text-[#0f5132]">
          <RefreshCw className="h-3.5 w-3.5" />
          AR Elektron Ticarət Qanunu (Maddə 9) · İstehlakçı Hüquqları
        </div>

        <h1
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          className="mt-4 text-3xl font-bold tracking-tight text-[#111315] sm:text-4xl"
        >
          Ləğv və Geri Ödəniş Qaydaları
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#57534e]">
          Sifira-da heç bir gizli abunəlik tələsi yoxdur. Qaydalarımız
          Azərbaycan Respublikasının &ldquo;Elektron ticarət haqqında&rdquo; və
          &ldquo;İstehlakçıların hüquqlarının müdafiəsi haqqında&rdquo;
          Qanunlarına tam uyğundur.
        </p>

        <div className="mt-8 space-y-6 rounded-[24px] border border-[#e6e4dd] bg-white p-6 text-sm leading-relaxed text-[#44403c] shadow-[0_1px_2px_rgba(17,19,21,0.04)] sm:p-8">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              1. 3 Günlük Pulsuz Sınaq (0 ₼)
            </h2>
            <p>
              3 günlük pulsuz sınaq zamanı bank kartı tələb olunmur və müddət
              bitdikdə kartınızdan avtomatik pul çıxılmır. Sınaq bitdikdə hesab
              avtomatik olaraq Pulsuz plana qayıdır.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              2. Aylıq Premium Abunəliyin (4,99 ₼/ay) Ləğvi
            </h2>
            <p>
              İstənilən vaxt tətbiqin içindən 1 kliklə abunəliyi ləğv edə
              bilərsiniz. Ləğvdən sonra ödəniş etdiyiniz dövrün sonuna qədər
              Premium imkanlar aktiv qalır və növbəti ay kartınızdan heç bir
              məbləğ çıxılmır.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              3. 7 İş Günü Ərzində İmtina və Tam Geri Ödəniş Hüququ (Maddə 9)
            </h2>
            <p>
              &ldquo;Elektron ticarət haqqında&rdquo; Qanunun 9-cu maddəsinə
              əsasən, həm <strong>Aylıq Premium (4,99 ₼)</strong>, həm də{" "}
              <strong>Ömürlük Pro (49,99 ₼)</strong> planını aldıqdan sonra{" "}
              <strong>7 iş günü ərzində</strong> heç bir cərimə olmadan imtina
              edib ödədiyiniz məbləğin 100% geri qaytarılmasını tələb edə
              bilərsiniz.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              4. Geri Ödəniş Necə İcra Olunur?
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                Müraciət üçün qeydiyyatdan keçdiyiniz e-poçt ünvanından{" "}
                <a
                  href="mailto:kerimhsvv@gmail.com"
                  className="font-semibold text-[#0f5132] hover:underline"
                >
                  kerimhsvv@gmail.com
                </a>{" "}
                ünvanına &ldquo;Geri ödəniş&rdquo; mövzusu ilə yazın.
              </li>
              <li>
                Müraciətiniz 3 iş günü ərzində təsdiqlənir və məbləğ bank
                prosedurlarından asılı olaraq 5–10 iş günü ərzində{" "}
                <strong>yalnız ödəniş etdiyiniz orijinal kart/hesaba</strong>{" "}
                geri qaytarılır.
              </li>
            </ul>
          </section>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#78716c]">
          <span>© 2026 Sifira · Bakı, Azərbaycan</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-[#0f5132] hover:underline">
              ← Məxfilik Siyasəti
            </Link>
            <Link href="/terms" className="text-[#0f5132] hover:underline">
              İstifadə Şərtləri →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
