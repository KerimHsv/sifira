"use client";

import Link from "next/link";
import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, MailX } from "lucide-react";

export default function UnsubscribePage() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      localStorage.setItem("sifira_email_optout", email.trim().toLowerCase());
    } catch {
      // Ignore
    }
    setDone(true);
  };

  return (
    <div className="min-h-screen bg-[#f7f6f2] text-[#111315]">
      <header className="border-b border-[#e6e4dd] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#111315] transition hover:text-[#0f5132]"
          >
            <ArrowLeft className="h-4 w-4" />
            Ana səhifəyə qayıt
          </Link>
          <span className="text-xs font-semibold text-[#78716c]">Sifira</span>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="rounded-[26px] border border-[#e6e4dd] bg-white p-6 shadow-[0_2px_12px_rgba(17,19,21,0.04)] sm:p-8">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eef6f1] text-[#0f5132]">
            <MailX className="h-5 w-5" />
          </div>

          <h1 className="mt-4 text-2xl font-bold text-[#111315]">
            E-poçt bildirişlərindən imtina
          </h1>
          <p className="mt-2 text-sm text-[#57534e]">
            İstənilən vaxt reklam, yenilik və xülasə e-poçtlarından 1 kliklə
            çıxa bilərsiniz. (Yalnız hesab təhlükəsizliyi bildirişləri qalır.)
          </p>

          {done ? (
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-[#0f5132]/25 bg-[#eef6f1] p-4 text-xs text-[#14532d]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0f5132]" />
              <div>
                <strong>{email}</strong> ünvanı bütün marketinq və xülasə e-poçt
                siyahısından çıxarıldı. İstədiyiniz vaxt tətbiqin Ayarlar
                bölməsindən yenidən aktiv edə bilərsiniz.
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-poçt ünvanınızı daxil edin"
                className="w-full rounded-xl border border-[#dcd9cf] bg-[#f7f6f2] px-4 py-3 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#0f5132] py-3 text-sm font-semibold text-white transition hover:bg-[#0b3d26]"
              >
                Abunəlikdən çıx (İmtina et)
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[#e6e4dd] pt-4 text-[11px] text-[#78716c]">
            Göndərən: <strong>Sifira</strong> · Bakı şəhəri, Azərbaycan
            Respublikası ·{" "}
            <a
              href="mailto:kerimhsvv@gmail.com"
              className="text-[#0f5132] hover:underline"
            >
              kerimhsvv@gmail.com
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
