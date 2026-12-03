"use client";

import React from "react";
import { Globe2, Handshake, ShieldCheck } from "lucide-react";
import { WordRevealHeading } from "@/components/motion/WordRevealHeading";
import { OFFICIAL_CLIENTS, OFFICIAL_PARTNERSHIPS } from "@/lib/company-profile";
import { COPY, useLocale } from "@/lib/i18n";

/**
 * Section #clients — Dual-Row Slow Blurred Marquee with Wider Executive Cards
 * Splits all clients & global partners cleanly into 2 calm opposing rows (150s & 165s)
 * with wide feathered blur masks on both edges (zero hard seam).
 */
export function ClientsShowcase() {
  const { locale } = useLocale();
  const t = COPY[locale].clients;

  const allEntries = [
    ...OFFICIAL_PARTNERSHIPS.map((p) => ({
      name: p.name,
      sub: p.role,
      isPartner: true,
    })),
    ...OFFICIAL_CLIENTS.map((name) => ({
      name,
      sub: locale === "id" ? "Klien Korporat" : "Corporate Client",
      isPartner: false,
    })),
  ];

  const half = Math.ceil(allEntries.length / 2);
  const rowA = allEntries.slice(0, half);
  const rowB = allEntries.slice(half);

  return (
    <section
      id="clients"
      className="overflow-hidden border-y border-slate-200/80 bg-[#F4F7FB] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
            {t.eyebrow}
          </p>
          <WordRevealHeading
            key={`cli-${locale}`}
            as="h2"
            text={t.heading}
            className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B2C5F] sm:text-4xl"
          />
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.subtitle}</p>
        </div>
      </div>

      {/* Dual-Row Slow Blurred Marquee with Wide Cards & Feathered Edge Blur */}
      <div className="relative mx-auto mt-10 max-w-[1640px]">
        <div
          aria-hidden="true"
          className="marquee-edge-blur-left pointer-events-none absolute inset-y-0 left-0 z-10 w-36 sm:w-56 lg:w-80"
        />
        <div
          aria-hidden="true"
          className="marquee-edge-blur-right pointer-events-none absolute inset-y-0 right-0 z-10 w-36 sm:w-56 lg:w-80"
        />

        <div className="blurred-marquee-mask space-y-5 py-4">
          {/* Row 1 — Slow Left Glide (150s) */}
          <div className="blurred-marquee-left gap-5">
            {[...rowA, ...rowA].map((item, idx) => (
              <div
                key={`r1-${item.name}-${idx}`}
                aria-hidden={idx >= rowA.length ? true : undefined}
                className={`card-executive flex min-w-[270px] shrink-0 items-center gap-4 rounded-2xl px-5 py-4 sm:min-w-[340px] sm:px-6 sm:py-4.5 ${
                  item.isPartner
                    ? "border-[#0D62B2]/35 bg-gradient-to-r from-[#F4F8FD] to-white"
                    : ""
                }`}
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    item.isPartner
                      ? "ndu-gradient-primary text-white"
                      : "bg-[#EBF3FA] text-[#0D62B2]"
                  }`}
                >
                  {item.isPartner ? (
                    <Handshake className="h-5 w-5" />
                  ) : (
                    <ShieldCheck className="h-5 w-5" />
                  )}
                </span>
                <div className="min-w-0 leading-snug">
                  <p className="truncate text-sm font-extrabold tracking-tight text-[#0B2C5F]">
                    {item.name}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-600">
                    {item.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Row 2 — Slow Right Glide (165s) */}
          <div className="blurred-marquee-right gap-5">
            {[...rowB, ...rowB].map((item, idx) => (
              <div
                key={`r2-${item.name}-${idx}`}
                aria-hidden={idx >= rowB.length ? true : undefined}
                className="card-executive flex min-w-[270px] shrink-0 items-center gap-4 rounded-2xl px-5 py-4 sm:min-w-[340px] sm:px-6 sm:py-4.5"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBF3FA] text-[#22A7E0]">
                  <Globe2 className="h-5 w-5" />
                </span>
                <div className="min-w-0 leading-snug">
                  <p className="truncate text-sm font-extrabold tracking-tight text-[#0B2C5F]">
                    {item.name}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-600">
                    {item.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
