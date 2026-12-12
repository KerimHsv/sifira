import Link from "next/link";
import { AlertTriangle, ArrowLeft, FileText } from "lucide-react";

export const metadata = {
  title: "İstifadə Şərtləri — Sifira",
  description:
    "AR 'Elektron ticarət haqqında', 'İstehlakçıların hüquqlarının müdafiəsi haqqında' və 'Ödəniş xidmətləri haqqında' Qanunlara uyğun İstifadə Şərtləri.",
};

export default function TermsPage() {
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
          <FileText className="h-3.5 w-3.5" />
          AR &ldquo;Elektron ticarət haqqında&rdquo; Qanunu · Son yenilənmə: 12 Dekabr 2026
        </div>

        <h1
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          className="mt-4 text-3xl font-bold tracking-tight text-[#111315] sm:text-4xl"
        >
          İstifadə Şərtləri və İctimai Oferta
        </h1>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#d97706]/30 bg-[#fef9e7] p-4 text-xs leading-relaxed text-[#78350f] sm:text-sm">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#b45309]" />
          <p>
            <strong>Mərkəzi Bank və Maliyyə Məsuliyyəti Xəbərdarlığı:</strong>{" "}
            Sifira bank, bank olmayan kredit təşkilatı (BOKT) və ya ödəniş
            təşkilatı deyil; istifadəçi vəsaitlərini saxlamır və köçürmür.
            Tətbiqdəki hesablamalar, borc bitmə tarixləri və AI köməkçi
            cavabları yalnız şəxsi planlaşdırma və məlumat xarakterlidir — rəsmi
            maliyyə, hüquqi və ya investisiya məsləhəti deyil.
          </p>
        </div>

        <div className="mt-6 space-y-6 rounded-[24px] border border-[#e6e4dd] bg-white p-6 text-sm leading-relaxed text-[#44403c] shadow-[0_1px_2px_rgba(17,19,21,0.04)] sm:p-8">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              1. Operator / Satıcı haqqında məcburi məlumatlar (Elektron ticarət qanunu, Maddə 5–6)
            </h2>
            <ul className="list-disc space-y-1 pl-5">
              <li><strong>Xidmətin adı:</strong> Sifira (sifira.az)</li>
              <li><strong>Hüquqi status:</strong> Açıq Beta / Fərdi Sahibkar (kommersiya ödənişlərindən əvvəl VÖEN məlumatları burada dərc olunur)</li>
              <li><strong>Ünvan:</strong> Bakı şəhəri, Azərbaycan Respublikası</li>
              <li>
                <strong>Əlaqə e-poçtu:</strong>{" "}
                <a href="mailto:kerimhsvv@gmail.com" className="font-semibold text-[#0f5132] hover:underline">
                  kerimhsvv@gmail.com
                </a>
              </li>
              <li><strong>Xüsusi lisenziya:</strong> Tələb olunmur (ödəniş/bank fəaliyyəti həyata keçirilmir).</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              2. Qiymətlər, Vergilər və Planlar (AZN)
            </h2>
            <p>
              Bütün qiymətlər Azərbaycan manatı (AZN / ₼) ilə və bütün tətbiq
              olunan vergilər daxil olmaqla açıq göstərilir:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li><strong>Pulsuz plan:</strong> 0,00 ₼ (maks. 2 borc, 3 abunəlik, gündə 3 AI sual, reklamlı).</li>
              <li><strong>3 günlük sınaq:</strong> 0,00 ₼ (kart məlumatı tələb olunmur, avtomatik pul çıxılmır).</li>
              <li><strong>Aylıq Premium:</strong> 4,99 ₼ / ay (bütün funksiyalar açıq, 0 reklam, istənilən vaxt 1 kliklə ləğv).</li>
              <li><strong>Ömürlük Pro:</strong> 49,99 ₼ birdəfəlik (0 reklam, təkrar çıxılma yoxdur).</li>
            </ul>
            <p className="text-xs text-[#78716c]">
              Ödəniş təsdiqindən əvvəl bütün seçimlərinizi yoxlamaq və səhvləri
              düzəltmək imkanı verilir (Elektron ticarət qanunu, Maddə 6).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              3. Reklam Qaydaları (&ldquo;Reklam haqqında&rdquo; Qanun)
            </h2>
            <p>
              Pulsuz planda göstərilən reklam blokları qanunvericiliyə uyğun
              olaraq açıq <strong>&ldquo;Reklam&rdquo;</strong> nişanı ilə
              işarələnir. Sınaq, Aylıq Premium və Ömürlük Pro planlarında heç
              bir reklam göstərilmir.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              4. Hesablamaların Dəqiqliyi və İstifadəçi Məsuliyyəti
            </h2>
            <p>
              Faiz qənaəti, borc bitmə tarixi və gündəlik xərc limiti sizin
              daxil etdiyiniz rəqəmlərə əsaslanır. Bankların müqavilə şərtləri,
              gecikmə cərimələri və valyuta məzənnələri dəyişə biləcəyi üçün
              yekun ödəniş məbləğini həmişə rəsmi bank çıxarışınızla yoxlayın.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              5. Müəllif Hüquqları, Şikayət-Silmə (Notice &amp; Takedown) və Məzmun
            </h2>
            <p>
              Sifira-da ictimai istifadəçi paylaşımı (forum, şəkil/video
              yükləmə) yoxdur — daxil edilən bütün maliyyə qeydləri yalnız
              istifadəçinin özünə məxsusdur. Tətbiqdəki bütün şriftlər və 3D
              ikonlar (CC0 lisenziyalı) xarici izləyici CDN-lərdən yox, birbaşa
              öz serverimizdən yüklənir. Hər hansı müəllif hüququ şikayəti
              olduqda{" "}
              <a
                href="mailto:kerimhsvv@gmail.com"
                className="font-semibold text-[#0f5132] hover:underline"
              >
                kerimhsvv@gmail.com
              </a>{" "}
              ünvanına bildiriş göndərildiyi andan etibarən 24–48 saat ərzində
              araşdırılır və müvafiq məzmun dərhal silinir.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              6. E-poçt Bildirişlərindən İmtina və Mübahisələrin Həlli
            </h2>
            <p>
              Göndərilən bütün yenilik/xülasə e-poçtlarında göndərən ünvanı və 1
              kliklə{" "}
              <Link
                href="/unsubscribe"
                className="font-semibold text-[#0f5132] hover:underline"
              >
                abunəlikdən çıxış (imtina)
              </Link>{" "}
              linki mövcuddur. Abunəliyin ləğvi və 7 iş günü ərzində imtina/geri
              ödəniş hüququnuz{" "}
              <Link href="/refund" className="font-semibold text-[#0f5132] hover:underline">
                Ləğv və Geri Ödəniş Qaydaları
              </Link>{" "}
              səhifəsində ətraflı göstərilmişdir. Bütün mübahisələr Azərbaycan
              Respublikasının qanunvericiliyinə uyğun olaraq danışıqlar yolu
              ilə, mümkün olmadıqda isə Azərbaycan Respublikasının məhkəmələrində
              həll edilir.
            </p>
          </section>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#78716c]">
          <span>© 2026 Sifira · Bakı, Azərbaycan</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-[#0f5132] hover:underline">
              ← Məxfilik Siyasəti
            </Link>
            <Link href="/refund" className="text-[#0f5132] hover:underline">
              Ləğv və Geri Ödəniş →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
