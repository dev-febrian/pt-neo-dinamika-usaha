"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { OFFICIAL_LEGALS_LICENSES } from "@/lib/company-profile";
import { COPY, useLocale } from "@/lib/i18n";

const CERTIFICATION_MOSAIC_SLOTS = [
  {
    id: "cert-ukas",
    eyebrow: { en: "United Kingdom Accreditation", id: "Akreditasi Inggris Raya" },
    title: "UKAS Management Systems",
    code: "5965 · Reg. Number 59Q24020",
    image: "/images/legals/cert-ukas.svg",
    imageClass: "max-h-[240px] sm:max-h-[280px] w-auto",
    spanClass: "md:col-span-5 md:row-span-2 min-h-[360px] md:min-h-[480px]",
    glowClass: "from-[#0D62B2]/10 via-transparent to-transparent",
  },
  {
    id: "cert-kan",
    eyebrow: { en: "National Accreditation Committee", id: "Komite Akreditasi Nasional" },
    title: "KAN — Komite Akreditasi Nasional",
    code: "LSSM-072-IDN · 02900000LSSM072",
    image: "/images/legals/cert-kan.svg",
    imageClass: "max-h-[145px] sm:max-h-[168px] w-auto",
    spanClass: "md:col-span-7 min-h-[232px]",
    glowClass: "from-[#22A7E0]/12 via-transparent to-transparent",
  },
  {
    id: "cert-partnership",
    eyebrow: { en: "Regional & Far East Network", id: "Jaringan Regional & Far East" },
    title: "International Strategic Partnership",
    code: "Admiral Testing Services (M) Sdn Bhd · Marine Cargo Bureau Far East",
    image: "/images/legals/cert-partnership.webp",
    imageClass: "max-h-[118px] sm:max-h-[132px] w-auto",
    spanClass: "md:col-span-4 min-h-[232px]",
    glowClass: "from-[#0B2C5F]/8 via-transparent to-transparent",
  },
  {
    id: "cert-iaf",
    eyebrow: { en: "Global Mutual Recognition", id: "Pengakuan Multilateral Global" },
    title: "IAF Multilateral Recognition",
    code: "International Accreditation Forum",
    image: "/images/legals/cert-iaf.webp",
    imageClass: "max-h-[112px] sm:max-h-[126px] w-auto",
    spanClass: "md:col-span-3 min-h-[232px]",
    glowClass: "from-[#22A7E0]/12 via-transparent to-transparent",
  },
];

/**
 * Section #legals — Refined Open-Canvas Mosaic Gallery & Hairline Legal Ledger
 * - Airy single-layer editorial cards (no nested double boxes, no rigid grid numbers)
 * - Soft ambient corner radiance + subtle corporate hover polish
 * - Paired with a Swiss hairline legal registry ledger underneath
 */
export function LegalsCardStack() {
  const { locale } = useLocale();
  const t = COPY[locale].legals;

  return (
    <section
      id="legals"
      className="relative overflow-hidden bg-gradient-to-b from-white via-[#F9FBFE] to-white py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Split Header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
              {t.eyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B2C5F] sm:text-4xl">
              {t.heading}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-500 lg:text-right">
            {t.subtitle}
          </p>
        </div>

        {/* Open-Canvas 4-Tile Asymmetric Mosaic Gallery (Zero Grid Numbers, Zero Box-in-Box) */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-12">
          {CERTIFICATION_MOSAIC_SLOTS.map((slot) => (
            <div
              key={slot.id}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-slate-200/80 bg-white p-7 shadow-[0_18px_48px_-28px_rgba(11,44,95,0.14)] transition-all duration-300 hover:border-[#0D62B2]/35 hover:shadow-[0_28px_60px_-26px_rgba(11,44,95,0.2)] sm:p-8 ${slot.spanClass}`}
            >
              {/* Soft Ambient Corner Radiance */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${slot.glowClass}`}
              />

              {/* Clean Eyebrow Label */}
              <div className="relative z-10">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0D62B2]/85">
                  {slot.eyebrow[locale]}
                </p>
              </div>

              {/* Open Breathing Stage for Official Accreditation Mark (No Inner Box) */}
              <div className="relative z-10 flex flex-1 items-center justify-center py-7 sm:py-8">
                <img
                  src={slot.image}
                  alt={slot.title}
                  loading="lazy"
                  className={`object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${slot.imageClass}`}
                />
              </div>

              {/* Refined Bottom Editorial Caption */}
              <div className="relative z-10 border-t border-slate-100 pt-4">
                <h3 className="text-base font-extrabold leading-snug text-[#0B2C5F] transition-colors group-hover:text-[#0D62B2] sm:text-[17px]">
                  {slot.title}
                </h3>
                <p className="mt-1 text-xs font-medium leading-relaxed text-slate-500">
                  {slot.code}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Swiss Hairline Legal & Licensing Registry Ledger */}
        <div className="mt-8 overflow-hidden rounded-[26px] border border-slate-200/85 bg-slate-200/70 shadow-[0_18px_46px_-30px_rgba(11,44,95,0.12)]">
          <div className="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-3">
            {OFFICIAL_LEGALS_LICENSES.map((legal) => (
              <div
                key={legal.title}
                className="group flex items-start gap-3.5 bg-white p-5 transition-colors duration-300 hover:bg-[#F5F9FE] sm:p-6"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FC] text-[#0D62B2] transition-colors duration-300 group-hover:bg-[#0B2C5F] group-hover:text-white">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-[13px] font-bold leading-snug text-[#0B2C5F]">
                    {legal.title}
                  </p>
                  <p className="text-xs font-semibold text-[#0D62B2]">{legal.reference}</p>
                  <p className="text-xs leading-relaxed text-slate-500">{legal.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
