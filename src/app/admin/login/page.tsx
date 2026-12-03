"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Login gagal.");
      } else {
        router.replace("/admin");
        router.refresh();
      }
    } catch {
      setError("Gagal terhubung ke server autentikasi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="ndu-hero-aurora relative flex min-h-screen items-center justify-center px-4 py-12">
      <div className="editorial-dots pointer-events-none absolute inset-0 opacity-30" />

      <div className="relative w-full max-w-md space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-blue-100 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Public Homepage
        </Link>

        <div className="rounded-3xl bg-white p-8 shadow-2xl shadow-[#071E42]/40">
          <div className="flex flex-col items-center text-center">
            <img
              src="/images/brand/logo-stacked.webp"
              alt="PT. Neo Dinamika Usaha"
              className="h-16 w-auto object-contain"
            />
            <div className="mt-4">
              <h1 className="text-lg font-extrabold text-[#0B2C5F]">Admin Command Portal</h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Corporate Management &amp; Operations System
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-bold text-slate-700"
              >
                Administrator Email
              </label>
              <input
                id="admin-email"
                required
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@neodinamikausaha.com"
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder-slate-400 transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-bold text-slate-700"
              >
                Password
              </label>
              <input
                id="admin-password"
                required
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder-slate-400 transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="ndu-gradient-primary inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#0B2C5F]/20 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2 disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {loading ? "Verifying Credentials..." : "Sign In Securely"}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 text-[11px] text-slate-600">
            <p className="flex items-center justify-center gap-2 font-semibold text-[#0D62B2]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Authorized Personnel Only · Protected Corporate Portal
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
