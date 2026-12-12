"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Cookie, Settings2, ShieldCheck, X } from "lucide-react";

const CONSENT_KEY = "sifira_cookie_consent_v1";

export interface CookieConsentState {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  decidedAt: string;
}

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [preferences, setPreferences] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CONSENT_KEY);
      if (!raw) {
        setVisible(true);
      } else {
        const parsed = JSON.parse(raw) as CookieConsentState;
        setPreferences(Boolean(parsed.preferences));
        setAnalytics(Boolean(parsed.analytics));
      }
    } catch {
      setVisible(true);
    }

    const onOpen = () => {
      setVisible(true);
      setShowCustomize(true);
    };
    window.addEventListener("sifira:open-cookie-consent", onOpen);
    return () =>
      window.removeEventListener("sifira:open-cookie-consent", onOpen);
  }, []);

  const saveChoice = (pref: boolean, anal: boolean) => {
    const state: CookieConsentState = {
      essential: true,
      preferences: pref,
      analytics: anal,
      decidedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
    setPreferences(pref);
    setAnalytics(anal);
    setVisible(false);
    setShowCustomize(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie seçimləri"
      className="fixed bottom-4 left-4 right-4 z-[60] max-w-md rounded-[22px] border border-[#dcd9cf] bg-white/95 p-4 text-[#111315] shadow-[0_18px_45px_rgba(17,19,21,0.14)] backdrop-blur-md sm:right-auto sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#eef6f1] text-[#0f5132]">
            <Cookie className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-[#111315]">
              Cookie (Kuki) seçimlərin
            </h3>
            <p className="text-[11px] text-[#78716c]">
              Avtomatik qəbul edilmir — qərar sənindir
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Yalnız zərurilərlə bağla"
          onClick={() => saveChoice(false, false)}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#78716c] transition hover:bg-[#f2f0ea] hover:text-[#111315]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-[#57534e]">
        Sifira hesab girişi və təhlükəsizlik üçün yalnız{" "}
        <strong className="text-[#111315]">zəruri texniki kukilərdən</strong>{" "}
        istifadə edir. Əlavə seçim və analitika kukiləri yalnız sənin icazənlə
        aktiv olur.{" "}
        <Link
          href="/privacy"
          className="font-semibold text-[#0f5132] underline-offset-2 hover:underline"
        >
          Məxfilik siyasəti
        </Link>
      </p>

      {showCustomize && (
        <div className="mt-3 space-y-2 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 font-semibold text-[#111315]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0f5132]" />
                Zəruri kukilər
              </div>
              <p className="text-[11px] text-[#78716c]">
                Hesaba giriş və CSRF təhlükəsizliyi üçün vacibdir.
              </p>
            </div>
            <span className="rounded-full bg-[#e8f4ee] px-2 py-0.5 text-[10px] font-bold text-[#0f5132]">
              Həmişə aktiv
            </span>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-2 border-t border-[#e6e4dd] pt-2">
            <div>
              <div className="font-semibold text-[#111315]">
                Seçim kukiləri
              </div>
              <p className="text-[11px] text-[#78716c]">
                Dil və görünüş ayarlarını yadda saxlayır.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences}
              onChange={(e) => setPreferences(e.target.checked)}
              className="h-4 w-4 accent-[#0f5132]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-2 border-t border-[#e6e4dd] pt-2">
            <div>
              <div className="font-semibold text-[#111315]">
                Anonim analitika
              </div>
              <p className="text-[11px] text-[#78716c]">
                Tətbiqi yaxşılaşdırmaq üçün adsız istifadə statistikası.
              </p>
            </div>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="h-4 w-4 accent-[#0f5132]"
            />
          </label>
        </div>
      )}

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => saveChoice(true, true)}
          className="flex-1 rounded-xl bg-[#0f5132] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#0b3d26]"
        >
          Hamısını qəbul et
        </button>
        <button
          type="button"
          onClick={() => saveChoice(false, false)}
          className="flex-1 rounded-xl border border-[#dcd9cf] bg-[#f7f6f2] px-3.5 py-2 text-xs font-semibold text-[#111315] transition hover:bg-[#eceae3]"
        >
          Yalnız zərurilər
        </button>
        {showCustomize ? (
          <button
            type="button"
            onClick={() => saveChoice(preferences, analytics)}
            className="w-full rounded-xl border border-[#0f5132]/30 bg-[#eef6f1] px-3 py-2 text-xs font-semibold text-[#0f5132] transition hover:bg-[#dff0e7]"
          >
            Seçimlərimi yadda saxla
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowCustomize(true)}
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-[#57534e] transition hover:bg-[#f2f0ea] hover:text-[#111315]"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Ayarlar
          </button>
        )}
      </div>
    </div>
  );
}
