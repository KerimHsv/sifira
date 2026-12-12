"use client";

import Link from "next/link";
import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, KeyRound, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Xəta baş verdi.");
      } else {
        setMessage(data.message);
      }
    } catch {
      setError("Serverlə əlaqə xətası.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f7f6f2] px-4 py-10 text-[#111315]">
      <div className="w-full max-w-md rounded-[28px] border border-[#e6e4dd] bg-white p-6 shadow-xl sm:p-8">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534e] hover:text-[#111315]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Girişə qayıt
        </Link>

        <div className="mt-5 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eef6f1] text-[#0f5132]">
          <KeyRound className="h-5 w-5" />
        </div>

        <h1 className="mt-4 text-2xl font-bold text-[#111315]">
          Şifrəni unutmusan?
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-[#57534e]">
          Qeydiyyatdan keçdiyin e-poçt ünvanını yaz. Əgər Gmail ilə daxil
          olmusansa, şifrəsiz birbaşa Google düyməsi ilə girə bilərsən.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/35 bg-[#fff1f2] px-3.5 py-2.5 text-xs text-[#9f1239]">
            {error}
          </div>
        )}

        {message ? (
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#0f5132]/25 bg-[#eef6f1] p-4 text-xs leading-relaxed text-[#14532d]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0f5132]" />
            <div>
              {message}
              <div className="mt-3">
                <a
                  href="/api/auth/google?mode=login"
                  className="inline-flex items-center rounded-full bg-[#0f5132] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0b3d26]"
                >
                  Google (Gmail) ilə daxil ol
                </a>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#44403c]">
                E-poçt ünvanı
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#78716c]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="adiniz@gmail.com"
                  className="w-full rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] py-3 pr-4 pl-10 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#0f5132] py-3 text-sm font-semibold text-white transition hover:bg-[#0b3d26] disabled:opacity-60"
            >
              {loading ? "Göndərilir..." : "Bərpa sorğusu göndər"}
            </button>
          </form>
        )}

        <p className="mt-5 border-t border-[#e6e4dd] pt-4 text-center text-[11px] text-[#78716c]">
          Təcili kömək üçün:{" "}
          <a
            href="mailto:kerimhsvv@gmail.com?subject=Sifira%20sifre%20berpasi"
            className="font-semibold text-[#0f5132] hover:underline"
          >
            kerimhsvv@gmail.com
          </a>
        </p>
      </div>
    </div>
  );
}
