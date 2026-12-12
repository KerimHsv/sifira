"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  CreditCard,
  ExternalLink,
  Lock,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";

interface AdminStats {
  generatedAt: string;
  totals: {
    users: number;
    usersLast24h: number;
    usersLast7d: number;
    debts: number;
    transactions: number;
    subscriptions: number;
    goals: number;
  };
  plans: {
    free: number;
    trial: number;
    monthly: number;
    lifetime: number;
  };
  recentUsers: Array<{
    id: string;
    name: string;
    email: string;
    createdAt: string;
    planTier: string;
    debtCount: number;
    txCount: number;
  }>;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Giriş icazəsi yoxdur.");
        setStats(null);
      } else {
        setStats(data);
      }
    } catch {
      setError("Serverlə əlaqə kəsildi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading && !stats) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f6f2] p-6 text-sm text-[#57534e]">
        Statistika yüklənir...
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f6f2] p-6">
        <div className="w-full max-w-md rounded-[26px] border border-[#e6e4dd] bg-white p-7 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ffe4e6] text-[#be123c]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-[#111315]">
            Yalnız Sahib Girişi
          </h1>
          <p className="mt-1.5 text-xs text-[#57534e]">
            {error || "Bu səhifə yalnız kerimhsvv@gmail.com hesabı ilə açılır."}
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <Link
              href="/login"
              className="rounded-full bg-[#0f5132] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0b3d26]"
            >
              Admin hesabı ilə daxil ol
            </Link>
            <Link
              href="/app"
              className="rounded-full border border-[#e6e4dd] bg-[#f7f6f2] px-5 py-2.5 text-xs font-semibold text-[#44403c]"
            >
              Tətbiqə qayıt
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f6f2] text-[#111315]">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534e] hover:text-[#111315]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Sifira Tətbiqinə qayıt
            </Link>
            <div className="mt-1.5 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#0f5132]" />
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Sifira Sahib Paneli
              </h1>
            </div>
            <p className="text-xs text-[#57534e]">
              Canlı PostgreSQL istifadəçi statistikası · Son yenilənmə:{" "}
              {new Date(stats.generatedAt).toLocaleTimeString("az-AZ")}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="https://vercel.com/dashboard"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dcd9cf] bg-white px-3.5 py-2 text-xs font-semibold text-[#111315] hover:border-[#0f5132]/40"
            >
              Vercel Analytics
              <ExternalLink className="h-3.5 w-3.5 text-[#0f5132]" />
            </a>
            <button
              type="button"
              onClick={loadStats}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0f5132] px-4 py-2 text-xs font-bold text-white hover:bg-[#0b3d26] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Yenilə
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-[22px] border border-[#0f5132]/25 bg-[#eef6f1] p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0f5132]">
              <span>Cəmi İstifadəçi</span>
              <Users className="h-4 w-4" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-[#111315]">
              {stats.totals.users}
            </div>
            <div className="mt-1 text-[11px] text-[#0f5132]">
              Son 24 saat: +{stats.totals.usersLast24h} · 7 gün: +
              {stats.totals.usersLast7d}
            </div>
          </div>

          <div className="rounded-[22px] border border-[#e6e4dd] bg-white p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-[#57534e]">
              <span>Aktiv Borclar</span>
              <CreditCard className="h-4 w-4 text-[#0f5132]" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-[#111315]">
              {stats.totals.debts}
            </div>
            <div className="mt-1 text-[11px] text-[#57534e]">
              Hədəflər: {stats.totals.goals}
            </div>
          </div>

          <div className="rounded-[22px] border border-[#e6e4dd] bg-white p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-[#57534e]">
              <span>Yazılan Xərclər</span>
              <Receipt className="h-4 w-4 text-[#b45309]" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-[#111315]">
              {stats.totals.transactions}
            </div>
            <div className="mt-1 text-[11px] text-[#57534e]">
              Abunəlik/Kommunal: {stats.totals.subscriptions}
            </div>
          </div>

          <div className="rounded-[22px] border border-[#e6e4dd] bg-white p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-[#57534e]">
              <span>Plan Bölgüsü</span>
              <Activity className="h-4 w-4 text-[#0f5132]" />
            </div>
            <div className="mt-2 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-[#57534e]">Pulsuz / Sınaq:</span>
                <strong>
                  {stats.plans.free} / {stats.plans.trial}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#0f5132]">Pro / Ömürlük:</span>
                <strong className="text-[#0f5132]">
                  {stats.plans.monthly} / {stats.plans.lifetime}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Users Table */}
        <div className="overflow-hidden rounded-[24px] border border-[#e6e4dd] bg-white">
          <div className="border-b border-[#e6e4dd] px-5 py-3.5">
            <h2 className="text-sm font-bold text-[#111315]">
              Son Qeydiyyatdan Keçənlər ({stats.recentUsers.length})
            </h2>
          </div>

          {stats.recentUsers.length === 0 ? (
            <p className="p-6 text-center text-xs text-[#57534e]">
              Hələ qeydiyyatdan keçən istifadəçi yoxdur.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f7f6f2] text-[#57534e]">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Ad</th>
                    <th className="px-4 py-2.5 font-semibold">E-poçt</th>
                    <th className="px-4 py-2.5 font-semibold">Plan</th>
                    <th className="px-4 py-2.5 font-semibold">Borc / Xərc</th>
                    <th className="px-4 py-2.5 font-semibold">Tarix</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceae3]">
                  {stats.recentUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-2.5 font-semibold text-[#111315]">
                        {u.name}
                      </td>
                      <td className="px-4 py-2.5 text-[#57534e]">{u.email}</td>
                      <td className="px-4 py-2.5">
                        <span className="rounded-full bg-[#eef6f1] px-2 py-0.5 text-[10px] font-bold uppercase text-[#0f5132]">
                          {u.planTier}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-[#44403c]">
                        {u.debtCount} borc · {u.txCount} xərc
                      </td>
                      <td className="px-4 py-2.5 text-[#78716c]">
                        {new Date(u.createdAt).toLocaleString("az-AZ", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
