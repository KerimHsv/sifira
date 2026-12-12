"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Circle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { validatePassword } from "@/lib/passwordRules";

interface AuthShellProps {
  mode: "register" | "login";
}

const HIGHLIGHTS = [
  {
    icon: "/icons/3d/coin.png",
    title: "Xırda Pul Yığımı",
    desc: "Gündəlik alış-verişdən qalan qəpikləri kənara qoyub borcunu sürətli azalt.",
  },
  {
    icon: "/icons/3d/bell.png",
    title: "Abunəlik Xəbərdarlığı",
    desc: "Pul çıxılmazdan 5 gün əvvəl xəbərdar ol, işlətmədiyini 1 kliklə dayandır.",
  },
  {
    icon: "/icons/3d/chart.png",
    title: "Ağıllı Borc Planı",
    desc: "Hansı borcu əvvəl bağlasan daha az faiz ödəyəcəyini canlı qrafikdə gör.",
  },
];

export default function AuthShell({ mode }: AuthShellProps) {
  const router = useRouter();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const passValidation = useMemo(() => validatePassword(password), [password]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const oauthErr = params.get("oauth_error");
    if (!oauthErr) return;

    const messages: Record<string, string> = {
      not_configured:
        "Google (Gmail) girişi üçün .env faylına GOOGLE_CLIENT_ID və GOOGLE_CLIENT_SECRET əlavə edilməlidir (Google Cloud Console-dan 2 dəqiqəyə pulsuz alınır).",
      cancelled: "Google ilə giriş ləğv edildi.",
      invalid_state: "Təhlükəsizlik yoxlaması keçmədi. Yenidən cəhd edin.",
      token_failed: "Google hesabından doğrulama alınmadı. Yenidən cəhd edin.",
      no_email: "Google hesabınızdan e-poçt ünvanı oxunmadı.",
      server_error: "Google ilə giriş zamanı server xətası baş verdi.",
    };
    setError(messages[oauthErr] || "Google ilə giriş zamanı xəta baş verdi.");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isRegister && !consentAccepted) {
      setError(
        "Qeydiyyat üçün Məxfilik Siyasəti, İstifadə Şərtləri və fərdi məlumatların emalı razılığını təsdiqləməlisiniz."
      );
      return;
    }

    if (isRegister && !passValidation.valid) {
      setError(
        passValidation.firstError ||
          "Zəhmət olmasa bütün şifrə qaydalarına əməl edin."
      );
      return;
    }

    setLoading(true);

    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Xəta baş verdi. Məlumatları yoxlayın.");
        setLoading(false);
        return;
      }

      router.push("/app");
      router.refresh();
    } catch {
      setError("Serverlə əlaqə qurula bilmədi. Yenidən yoxlayın.");
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-[100svh] w-full flex-col bg-[#f7f6f2] text-[#111315] lg:grid lg:grid-cols-12">
      {/* Subtle single emerald ambient radial */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-32 left-1/4 h-[560px] w-[760px] -translate-x-1/2"
          style={{
            background:
              "radial-gradient(ellipse at 50% 40%, rgba(16,185,129,0.14) 0%, transparent 66%)",
          }}
        />
      </div>

      {/* Left Column: Supahero Showcase + 3dicons */}
      <div className="relative z-10 hidden flex-col justify-between border-r border-[#e6e4dd] p-10 lg:col-span-6 lg:flex xl:p-14">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-sm text-[#57534e] transition hover:text-[#111315]"
          >
            <ArrowLeft className="h-4 w-4" />
            Ana səhifəyə qayıt
          </Link>

          <div className="mt-12 flex items-center gap-3">
            <svg
              width="34"
              height="34"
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
                fontSize: "20px",
                fontWeight: 700,
                letterSpacing: "-0.025em",
              }}
              className="text-[#111315]"
            >
              Sifira
            </span>
          </div>

          <h1
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: "clamp(2.2rem, 3.6vw, 3.2rem)",
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
            }}
            className="mt-8 max-w-md font-medium text-[#111315]"
          >
            Borclarını{" "}
            <em
              style={{
                fontFamily: "'Instrument Serif', Georgia, serif",
                fontStyle: "italic",
                fontWeight: 400,
              }}
              className="text-[#0f5132]"
            >
              sıfıra
            </em>{" "}
            endirməyə 30 saniyə qaldı.
          </h1>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#57534e]">
            Heç bir bank şifrəsi tələb olunmur. Pulsuz hesabını yarat, kredit və
            abunəliklərini bir ekrandan idarə et.
          </p>

          <div className="mt-10 space-y-3.5">
            {HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="flex items-center gap-4 rounded-2xl border border-[#e6e4dd] bg-white/80 p-4"
              >
                <img
                  src={item.icon}
                  alt=""
                  aria-hidden="true"
                  width={44}
                  height={44}
                  className="h-11 w-11 shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
                />
                <div>
                  <div className="text-sm font-semibold text-[#111315]">
                    {item.title}
                  </div>
                  <p className="mt-0.5 text-xs text-[#57534e]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#e6e4dd] pt-5 text-xs text-[#78716c]">
          <span>0 ₼ Açıq Beta · Azərbaycan</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            SIFIRA · BAKU
          </span>
        </div>
      </div>

      {/* Right Column: Auth Form Card */}
      <div className="relative z-10 flex flex-1 flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-6">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile back link */}
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs text-[#57534e] hover:text-[#111315]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Ana səhifə
            </Link>
            <span className="text-sm font-bold text-[#111315]">Sifira</span>
          </div>

          <div className="rounded-[28px] border border-[#e6e4dd] bg-white/95 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
            <div className="flex items-center justify-between">
              <span
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className="inline-flex items-center gap-2 rounded-full border border-[#0f5132]/25 bg-[#eef6f1] px-3 py-1 text-[10.5px] uppercase tracking-[0.14em] text-[#0f5132]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#0f5132]" />
                {isRegister ? "Pulsuz Hesab" : "Xoş Gəldin"}
              </span>
              <img
                src={
                  isRegister ? "/icons/3d/rocket.png" : "/icons/3d/star.png"
                }
                alt=""
                aria-hidden="true"
                width={40}
                height={40}
                className="h-10 w-10 select-none object-contain pointer-events-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
              />
            </div>

            <h2
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                letterSpacing: "-0.025em",
              }}
              className="mt-4 text-2xl font-bold text-[#111315]"
            >
              {isRegister ? "İndi pulsuz başla" : "Hesabına daxil ol"}
            </h2>
            <p className="mt-1.5 text-xs text-[#57534e]">
              {isRegister
                ? "Kredit kartı tələb olunmur — 0 ₼ ilə hesabını yarat."
                : "Borclarını, abunəliklərini və qənaət planını davam etdir."}
            </p>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-500/35 bg-[#fff1f2] px-3.5 py-2.5 text-xs leading-relaxed text-[#9f1239]"
              >
                {error}
              </div>
            )}

            {/* Google / Gmail OAuth Button + Transparency Note */}
            <a
              href={`/api/auth/google?mode=${mode}`}
              className="mt-5 inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#dcd9cf] bg-white px-4 py-3 text-sm font-semibold text-[#111315] shadow-[0_1px_2px_rgba(17,19,21,0.05)] transition hover:border-[#c7c3b8] hover:bg-[#f7f6f2]"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              {isRegister
                ? "Google (Gmail) ilə qeydiyyatdan keç"
                : "Google (Gmail) ilə daxil ol"}
            </a>
            <p className="mt-2 text-center text-[11px] leading-snug text-[#78716c]">
              Gmail məktublarınız <strong>oxunmur</strong> — yalnız ad və
              təsdiqlənmiş e-poçt ünvanınız hesabınızı tanımaq üçün istifadə
              olunur.
            </p>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#e6e4dd]" />
              <span className="text-[11px] font-medium text-[#78716c]">
                və ya e-poçt ilə
              </span>
              <div className="h-px flex-1 bg-[#e6e4dd]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1.5 block text-xs font-medium text-[#44403c]"
                  >
                    Ad və Soyad
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#78716c]" />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Məs: Murad Əliyev"
                      className="w-full rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] py-3 pr-4 pl-10 text-sm text-[#111315] placeholder:text-[#78716c] outline-none transition focus:border-[#0f5132]/70 focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-xs font-medium text-[#44403c]"
                >
                  E-poçt ünvanı
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#78716c]" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="adiniz@mail.az"
                    className="w-full rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] py-3 pr-4 pl-10 text-sm text-[#111315] placeholder:text-[#78716c] outline-none transition focus:border-[#0f5132]/70 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium text-[#44403c]"
                  >
                    Şifrə
                  </label>
                  {!isRegister && (
                    <Link
                      href="/forgot-password"
                      className="text-[11px] font-semibold text-[#0f5132] hover:underline"
                    >
                      Şifrəni unutdum?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#78716c]" />
                  <input
                    id="auth-password"
                    type={showPass ? "text" : "password"}
                    required
                    minLength={isRegister ? 8 : 6}
                    autoComplete={
                      isRegister ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      isRegister
                        ? "Min. 8 simvol, A-z, 0-9, !@#"
                        : "Şifrənizi daxil edin"
                    }
                    className="w-full rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] py-3 pr-11 pl-10 text-sm text-[#111315] placeholder:text-[#78716c] outline-none transition focus:border-[#0f5132]/70 focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <button
                    type="button"
                    aria-label={showPass ? "Şifrəni gizlət" : "Şifrəni göstər"}
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-[#78716c] transition hover:text-[#44403c]"
                  >
                    {showPass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Live Password Strength Meter & 5-Rule Checklist */}
                {isRegister && (
                  <div className="mt-2.5 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] p-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-[#57534e]">
                        Şifrə gücü
                      </span>
                      <span
                        className={`font-bold ${
                          passValidation.score >= 5
                            ? "text-[#0f5132]"
                            : passValidation.score >= 3
                            ? "text-[#b45309]"
                            : "text-[#be123c]"
                        }`}
                      >
                        {password.length === 0
                          ? "Daxil edilməyib"
                          : passValidation.strengthLabel}
                      </span>
                    </div>
                    <div className="mt-1.5 grid grid-cols-5 gap-1">
                      {[1, 2, 3, 4, 5].map((step) => (
                        <div
                          key={step}
                          className={`h-1.5 rounded-full transition-colors ${
                            passValidation.score >= step
                              ? passValidation.score >= 5
                                ? "bg-[#0f5132]"
                                : passValidation.score >= 3
                                ? "bg-[#b45309]"
                                : "bg-[#be123c]"
                              : "bg-[#dcd9cf]"
                          }`}
                        />
                      ))}
                    </div>
                    <ul className="mt-2.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
                      {passValidation.rules.map((rule) => (
                        <li
                          key={rule.id}
                          className={`flex items-center gap-1.5 text-[11px] transition-colors ${
                            rule.passed
                              ? "font-medium text-[#0f5132]"
                              : "text-[#78716c]"
                          }`}
                        >
                          {rule.passed ? (
                            <Check className="h-3 w-3 shrink-0 text-[#0f5132]" />
                          ) : (
                            <Circle className="h-2.5 w-2.5 shrink-0 text-[#c7c3b8]" />
                          )}
                          <span>{rule.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {isRegister && (
                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] p-3 text-[11.5px] leading-relaxed text-[#57534e]">
                  <input
                    type="checkbox"
                    required
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#0f5132]"
                  />
                  <span>
                    <Link
                      href="/privacy"
                      target="_blank"
                      className="font-semibold text-[#0f5132] hover:underline"
                    >
                      Məxfilik Siyasəti
                    </Link>
                    ,{" "}
                    <Link
                      href="/terms"
                      target="_blank"
                      className="font-semibold text-[#0f5132] hover:underline"
                    >
                      İstifadə Şərtləri
                    </Link>{" "}
                    və{" "}
                    <Link
                      href="/refund"
                      target="_blank"
                      className="font-semibold text-[#0f5132] hover:underline"
                    >
                      Geri Ödəniş Qaydaları
                    </Link>{" "}
                    ilə tanış oldum; AR &ldquo;Fərdi məlumatlar haqqında&rdquo;
                    Qanununa uyğun fərdi məlumatlarımın emalına və transsərhəd
                    ötürülməsinə (Maddə 14) açıq razılıq verirəm.
                  </span>
                </label>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0f5132] py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(16,185,129,0.65)] transition hover:bg-[#0b3d26] disabled:opacity-60"
              >
                {loading
                  ? "Gözləyin..."
                  : isRegister
                  ? "İndi pulsuz başla"
                  : "Daxil ol"}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            {/* Bottom Switcher ("Artıq bir hesabın var? Daxil ol") */}
            <div className="mt-6 border-t border-[#e6e4dd] pt-5 text-center text-xs text-[#57534e]">
              {isRegister ? (
                <p>
                  Artıq bir hesabın var?{" "}
                  <Link
                    href="/login"
                    className="font-semibold text-[#0f5132] transition hover:text-[#0f5132]"
                  >
                    Daxil ol
                  </Link>
                </p>
              ) : (
                <p>
                  Hələ hesabın yoxdur?{" "}
                  <Link
                    href="/register"
                    className="font-semibold text-[#0f5132] transition hover:text-[#0f5132]"
                  >
                    İndi pulsuz başla
                  </Link>
                </p>
              )}

              <div className="mt-3">
                <Link
                  href="/app"
                  className="inline-flex items-center gap-1 text-[11.5px] text-[#78716c] transition hover:text-[#44403c]"
                >
                  Qeydiyyatsız Demo rejimində bax →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
