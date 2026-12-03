"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Compass } from "lucide-react";
import { WordRevealHeading } from "@/components/motion/WordRevealHeading";
import { OFFICIAL_THIRTEEN_SERVICES } from "@/lib/company-profile";
import { COPY, useLocale } from "@/lib/i18n";

const EXECUTIVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface FullScopeCarouselProps {
  onSelectService: (serviceTitle: string) => void;
}

/**
 * Complete Scope of 13 Official Services — Swiss Architectural Hairline Grid
 * Clean typographic bento/index grid designed specifically for text-only services:
 * - 13 numbered service cells (1..13) separated by crisp 1px architectural gridlines
 * - Sealed by a 2-column Deep Royal Navy custom-consultation cell so desktop (3x5)
 *   and tablet (2x7) form a perfectly balanced rectangle with zero orphan gaps
 */
export function FullScopeCarousel({ onSelectService }: FullScopeCarouselProps) {
  const { locale } = useLocale();
  const t = COPY[locale].fullScope;

  return (
    <section className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Split Header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
              {locale === "id" ? "Portofolio Layanan Lengkap" : "Full Service Portfolio"}
            </p>
            <WordRevealHeading
              key={`scope13-${locale}`}
              as="h2"
              text={t.title}
              className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B2C5F] sm:text-4xl"
            />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-500 lg:text-right">
            {t.subtitle}
          </p>
        </div>

        {/* =========================================================
            SWISS ARCHITECTURAL HAIRLINE INDEX GRID (3x5 Desktop · 2x7 Tablet)
           ========================================================= */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-200/75 shadow-[0_24px_60px_-34px_rgba(11,44,95,0.14)]">
          <div className="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-3">
            {OFFICIAL_THIRTEEN_SERVICES.map((srv, idx) => (
              <motion.div
                key={srv.code}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: Math.min((idx % 3) * 0.06, 0.18),
                  ease: EXECUTIVE_EASE,
                }}
                className="group relative bg-white transition-colors duration-300 hover:bg-[#F5F9FE]"
              >
                {/* Hover Top Accent Hairline */}
                <div
                  aria-hidden="true"
                  className="ndu-gradient-primary pointer-events-none absolute inset-x-0 top-0 h-[2.5px] origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                />

                <Link
                  href="/#inquiry"
                  onClick={() => onSelectService(srv.title)}
                  className="flex h-full min-h-[208px] flex-col justify-between p-6 sm:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-xl bg-[#EEF5FC] px-2.5 text-xs font-extrabold text-[#0D62B2] transition-colors duration-300 group-hover:bg-[#0B2C5F] group-hover:text-white">
                        {Number(srv.code)}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-slate-300 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0D62B2]" />
                    </div>

                    <h3 className="mt-5 text-[17px] font-bold leading-snug tracking-[-0.015em] text-[#0B2C5F] transition-colors duration-300 group-hover:text-[#0D62B2]">
                      {srv.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.68] text-slate-500">
                      {srv.detail}
                    </p>
                  </div>

                  <div className="mt-6 flex translate-y-2 items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0D62B2] opacity-0 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100">
                    <span>{locale === "id" ? "Ajukan Layanan" : "Request Scope"}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </Link>
              </motion.div>
            ))}

            {/* Closing Executive Consultation Cell (Seals Grid: 1 col on Tablet, 2 cols on Desktop) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: 0.12, ease: EXECUTIVE_EASE }}
              className="ndu-gradient-primary relative flex flex-col justify-between overflow-hidden p-7 text-white sm:col-span-1 sm:p-8 lg:col-span-2"
            >
              <div className="editorial-dots pointer-events-none absolute inset-0 opacity-25" />

              <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <div className="max-w-lg space-y-2.5">
                  <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7DD3FC]">
                    <Compass className="h-3.5 w-3.5" />
                    {locale === "id"
                      ? "Kebutuhan Inspeksi Khusus"
                      : "Tailored Inspection Scope"}
                  </span>
                  <h3 className="text-xl font-extrabold leading-snug tracking-tight text-white sm:text-2xl">
                    {locale === "id"
                      ? "Membutuhkan Protokol Survei atau Uji Lab Khusus?"
                      : "Need a Custom Marine Survey or Lab Protocol?"}
                  </h3>
                  <p className="text-sm leading-relaxed text-blue-100/85">
                    {locale === "id"
                      ? "Tim surveyor independen kami siap menyusun metodologi inspeksi dan jadwal penugasan 24/7 sesuai kebutuhan kontrak kapal & komoditas Anda."
                      : "Our certified surveyors design bespoke inspection methodologies and 24/7 port attendance aligned with your vessel and trade contracts."}
                  </p>
                </div>

                <Link
                  href="/#inquiry"
                  className="btn-light-sweep group inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-white px-6 py-3 text-xs font-bold tracking-wide text-[#0B2C5F] shadow-lg shadow-[#071E42]/25 transition hover:bg-blue-50 lg:self-end"
                >
                  <span>
                    {locale === "id" ? "Konsultasi Teknis" : "Consult Our Team"}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
