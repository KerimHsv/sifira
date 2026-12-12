import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Məxfilik Siyasəti — Sifira",
  description:
    "Azərbaycan Respublikasının 'Fərdi məlumatlar haqqında' Qanununa (№ 998-IIIQ) uyğun Məxfilik Siyasəti və Gmail (Google OAuth) istifadə qaydaları.",
};

export default function PrivacyPage() {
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
          <ShieldCheck className="h-3.5 w-3.5" />
          AR &ldquo;Fərdi məlumatlar haqqında&rdquo; Qanunu (№ 998-IIIQ) · Son yenilənmə: 12 Dekabr 2026
        </div>

        <h1
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          className="mt-4 text-3xl font-bold tracking-tight text-[#111315] sm:text-4xl"
        >
          Məxfilik Siyasəti və Fərdi Məlumatların Qorunması
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#57534e]">
          Bu sənəd Sifira veb tətbiqində şəxsi məlumatların toplanması, emalı,
          saxlanması, transsərhəd ötürülməsi və məhv edilməsi qaydalarını
          Azərbaycan Respublikasının 11 may 2010-cu il tarixli{" "}
          <strong>&ldquo;Fərdi məlumatlar haqqında&rdquo; Qanununa (№ 998-IIIQ)</strong>{" "}
          uyğun olaraq tənzimləyir.
        </p>

        <div className="mt-8 space-y-6 rounded-[24px] border border-[#e6e4dd] bg-white p-6 text-sm leading-relaxed text-[#44403c] shadow-[0_1px_2px_rgba(17,19,21,0.04)] sm:p-8">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              1. Gmail (Google Hesabı) məlumatlarını niyə və necə istifadə edirik?
            </h2>
            <p>
              &ldquo;Google (Gmail) ilə qeydiyyatdan keç / daxil ol&rdquo; düyməsini
              seçdikdə Google OAuth 2.0 protokolu vasitəsilə yalnız 3 minimal sahə
              tələb olunur: <code>openid</code>, <code>email</code> (təsdiqlənmiş
              Gmail ünvanınız) və <code>profile</code> (adınız).
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Məqsəd:</strong> Şifrə əzbərləmədən hesabınızı tanımaq,
                təhlükəsiz giriş təmin etmək və borc/büdcə qeydlərinizi yalnız
                sizin hesabınıza bağlamaq.
              </li>
              <li>
                <strong>Nəyi HEÇ VAXT oxumuruq:</strong> Gmail məktublarınızı,
                kontaktlarınızı, Google Drive fayllarınızı, təqviminizi və ya
                bank məktublarınızı <strong>heç vaxt oxumuruq və giriş icazəsi
                istəmirik</strong>.
              </li>
              <li>
                <strong>Üçüncü tərəflərə satış yoxdur:</strong> Gmail ünvanınız
                reklam şirkətlərinə satılmır və spam məqsədilə ötürülmür.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              2. Bank məlumatları — Nələri HEÇ VAXT istəmirik?
            </h2>
            <p>
              Sifira bank kartınızın 16 rəqəmli nömrəsini, CVV/CVC kodunu, PIN
              kodunuzu, mobil bankçılıq şifrənizi və ya SMS təsdiq (OTP)
              kodlarınızı heç vaxt istəmir və saxlamır. Yüklədiyiniz CSV, TXT və
              ya PDF bank çıxarışları yalnız əməliyyat sətirlərini oxumaq üçün
              ani olaraq yaddaşda emal olunur və faylın özü serverdə saxlanmır.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              3. Toplanan məlumatların növləri və saxlanma müddəti (Maddə 8 &amp; 9)
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Hesab məlumatları:</strong> Ad, soyad, e-poçt ünvanı və
                kriptoqrafik heşlənmiş şifrə (<code>scrypt</code>) — hesabınız aktiv
                olduğu müddətdə saxlanır.
              </li>
              <li>
                <strong>Maliyyə planlama qeydləri:</strong> Özünüzün daxil etdiyi
                borc, abunəlik, xərc, büdcə və hədəf qeydləri — hesabınızı
                silənədək saxlanır.
              </li>
              <li>
                <strong>Kukilər (Cookies):</strong> Sayta giriş zamanı əlavə
                kukilər avtomatik qəbul edilmir. Yalnız giriş sessiyası və CSRF
                təhlükəsizliyi üçün zəruri texniki kukilər işləyir; seçim və
                analitika kukiləri yalnız sizin açıq razılığınızla aktivləşir.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              4. Transsərhəd məlumat ötürülməsi (Maddə 14)
            </h2>
            <p>
              Google OAuth girişi, bulud server infrastrukturu (məs. Vercel) və
              ya Telegram bildiriş botu istifadə edildikdə texniki hesab
              məlumatları Azərbaycan Respublikasının hüdudlarından kənarda
              yerləşən etibarlı serverlərə ötürülə bilər. Qeydiyyat zamanı
              təsdiq qutusunu işarələməklə &ldquo;Fərdi məlumatlar haqqında&rdquo;
              Qanunun 14-cü maddəsinə uyğun olaraq bu transsərhəd ötürülməyə
              açıq razılıq verirsiniz.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#111315]">
              5. Sizin qanuni hüquqlarınız (Fəsil III &amp; Maddə 2.1.17)
            </h2>
            <p>
              Azərbaycan qanunvericiliyinə əsasən hər bir istifadəçinin aşağıdakı
              hüquqları var:
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Haqqında toplanmış məlumatların tərkibi və məqsədi barədə məlumat almaq;</li>
              <li>Öz məlumatları ilə tanış olmaq və surətini (CSV/JSON) yükləmək;</li>
              <li>Qeyri-dəqiq məlumatların düzəldilməsini və ya bloklanmasını tələb etmək;</li>
              <li>
                <strong>Bərpa olunmaz şəkildə silinmə (məhv edilmə):</strong>{" "}
                İstənilən vaxt tətbiqin <strong>Ayarlar (⚙️)</strong> bölməsindən
                &ldquo;Hesabımı və Bütün Məlumatlarımı Birdəfəlik Sil&rdquo; düyməsi ilə
                bütün məlumatlarınızı bazadan bərpa olunmaz şəkildə dərhal silə
                və razılığınızı geri götürə bilərsiniz;
              </li>
              <li>
                Yalnız avtomatlaşdırılmış emal (AI cavabları) əsasında hüquqi
                nəticə doğuran qərarlara etiraz etmək (Sifira AI yalnız məsləhət
                xarakterlidir, yekun qərar həmişə sizindir).
              </li>
            </ul>
          </section>

          <section className="space-y-2 border-t border-[#e6e4dd] pt-5">
            <h2 className="text-base font-bold text-[#111315]">
              6. Operator və Əlaqə
            </h2>
            <p className="text-[#57534e]">
              Fərdi məlumatların operatoru: <strong>Sifira (Bakı, Azərbaycan)</strong>
              <br />
              Müraciət və razılığın geri götürülməsi üçün e-poçt:{" "}
              <a
                href="mailto:kerimhsvv@gmail.com"
                className="font-semibold text-[#0f5132] hover:underline"
              >
                kerimhsvv@gmail.com
              </a>
            </p>
          </section>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#78716c]">
          <span>© 2026 Sifira · Bakı, Azərbaycan</span>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="text-[#0f5132] hover:underline">
              İstifadə Şərtləri →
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
