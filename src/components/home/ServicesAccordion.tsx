"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, ChevronRight, X } from "lucide-react";
import { WordRevealHeading } from "@/components/motion/WordRevealHeading";
import { COPY, useLocale } from "@/lib/i18n";

const EXECUTIVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const AUTO_ADVANCE_MS = 4000;

export interface CoreServiceItem {
  id: string;
  number: string;
  title: string;
  category: { en: string; id: string };
  description: { en: string; id: string };
  highlights: string[];
  image: string;
}

interface ServicesAccordionProps {
  services: CoreServiceItem[];
  onSelectService: (title: string) => void;
}

/**
 * Constant-sum flex-grow weights so:
 * - Active service ALWAYS keeps the exact same width on every slide (1 through 10),
 *   never shrinking on middle slides
 * - All 9 stacked slats (left + right) share uniform, comfortable, non-thin widths
 */
function getCardFlexWeight(isMain: boolean, viewportWidth: number): number {
  if (viewportWidth < 640) {
    // Mobile: active ~71%, each of 9 slats ~3.2%
    return isMain ? 22 : 1;
  }
  if (viewportWidth < 1024) {
    // Tablet: active ~67%, each of 9 slats ~3.7%
    return isMain ? 18 : 1;
  }
  // Desktop: active ALWAYS 71%, all 9 left/right slats uniform (~36px each)
  return isMain ? 22 : 1;
}

/**
 * Section #services — Bilateral Stacking Progressive Strip Carousel
 * - All 10 services remain permanently mounted in one seamless accordion row on sm+
 * - On narrow mobile (< 640px), shows full-width active card + crisp 1..10 selector strip (avoids untappable 8px slats)
 * - Auto-advances every 4 seconds (only pauses while full detail drawer is open)
 * - Single bottom-center service number (1..10) & consistent corporate typography
 */
export function ServicesAccordion({ services, onSelectService }: ServicesAccordionProps) {
  const { locale } = useLocale();
  const t = COPY[locale].services;
  const total = services.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(1280);

  const goNext = useCallback(() => {
    setIsExpanded(false);
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setIsExpanded(false);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleCardClick = useCallback(
    (idx: number) => {
      if (idx === activeIndex) {
        setIsExpanded((prev) => !prev);
        return;
      }
      setIsExpanded(false);
      setActiveIndex(idx);
    },
    [activeIndex]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const update = () => setViewportWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  // Auto-advance runs continuously even when pointer moves over the section;
  // only pauses while the user intentionally opens the full service detail drawer.
  const autoPlayActive = !isExpanded && total > 1;

  useEffect(() => {
    if (!autoPlayActive) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setTimeout(() => {
      goNext();
    }, AUTO_ADVANCE_MS);

    return () => window.clearTimeout(timer);
  }, [autoPlayActive, activeIndex, goNext]);

  useEffect(() => {
    if (!isExpanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isExpanded]);

  const isMobile = viewportWidth < 640;
  const activeService = services[activeIndex];

  return (
    <section
      id="services"
      className="ndu-surface-aurora relative border-y border-slate-200/80 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Standard Corporate Header + Minimal Top-Right Arrow Pair */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
              {t.eyebrow}
            </p>
            <WordRevealHeading
              key={`srv-${locale}`}
              as="h2"
              text={t.heading}
              className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B2C5F] sm:text-4xl"
            />
          </div>

          {/* Crisp Square-Rounded Prev / Next Controls */}
          <div className="flex items-center gap-2 self-start sm:self-end">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous service"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-[#0B2C5F] shadow-xs transition hover:border-[#0D62B2] hover:bg-[#0B2C5F] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] active:scale-95"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next service"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-[#0B2C5F] shadow-xs transition hover:border-[#0D62B2] hover:bg-[#0B2C5F] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] active:scale-95"
            >
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* =========================================================
            BILATERAL STACKING PROGRESSIVE STRIP CAROUSEL (ALL 10 PERSISTENT ON SM+)
           ========================================================= */}
        <div className="mt-7">
          <div className="flex h-[320px] w-full items-stretch gap-1.5 sm:h-[400px] sm:gap-2 lg:h-[455px]">
            {services.map((service, idx) => {
              const isMain = idx === activeIndex;
              const flexWeight = getCardFlexWeight(isMain, viewportWidth);

              return (
                <motion.button
                  key={service.id}
                  type="button"
                  onClick={() => handleCardClick(idx)}
                  animate={{ flexGrow: isMobile ? (isMain ? 1 : 0) : flexWeight }}
                  transition={{ duration: 0.42, ease: EXECUTIVE_EASE }}
                  style={{
                    flexBasis: 0,
                    minWidth: 0,
                  }}
                  title={`${idx + 1}. ${service.title}`}
                  aria-label={
                    isMain
                      ? `${service.title} — ${isExpanded ? "close details" : "open details"}`
                      : `Open service ${idx + 1}: ${service.title}`
                  }
                  aria-current={isMain ? "true" : undefined}
                  className={`group relative h-full cursor-pointer overflow-hidden text-left transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2 ${
                    isMain
                      ? "rounded-2xl bg-[#071E42] shadow-[0_24px_54px_-20px_rgba(11,44,95,0.34)] ring-1 ring-[#0B2C5F]/15"
                      : "hidden rounded-xl bg-slate-300 shadow-sm ring-1 ring-slate-300/80 hover:ring-[#0D62B2]/50 sm:block"
                  }`}
                >
                  <img
                    src={service.image}
                    alt={service.title}
                    loading={idx === 0 ? "eager" : "lazy"}
                    className={`h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isMain
                        ? "scale-[1.01] grayscale-0 brightness-100 contrast-100 saturate-100 group-hover:scale-[1.04]"
                        : "grayscale brightness-95 contrast-90 opacity-75 group-hover:scale-[1.05] group-hover:opacity-90"
                    }`}
                  />

                  {/* Gray-Fog Veil on Inactive Left/Right Slats (dissolves to vivid color when active) */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                      isMain
                        ? "bg-gradient-to-t from-[#041128]/82 via-[#041128]/16 to-transparent opacity-100"
                        : "bg-gradient-to-b from-slate-300/50 via-slate-400/38 to-slate-700/60 backdrop-blur-[1.5px] opacity-100 group-hover:opacity-80"
                    }`}
                  />

                  {/* Active Main Card Overlay: Minimal Bottom-Left Title + Centered Single Service Number */}
                  <AnimatePresence>
                    {isMain && (
                      <motion.div
                        key={`overlay-${service.id}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.28, delay: 0.06, ease: EXECUTIVE_EASE }}
                        className="pointer-events-none absolute inset-0 z-10"
                      >
                        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-5 pb-9 sm:px-7 sm:pb-10">
                          <div className="max-w-[88%]">
                            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7DD3FC]">
                              {service.category[locale]}
                            </p>
                            <h3 className="mt-1 text-lg font-extrabold tracking-tight text-white drop-shadow-xs sm:text-2xl">
                              {service.title}
                            </h3>
                          </div>
                        </div>

                        {/* Single Service Number Centered at Bottom */}
                        <div className="absolute inset-x-0 bottom-2.5 text-center">
                          <span className="text-xs font-bold tracking-wide text-white/90">
                            {idx + 1}
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Uniform Centered Service Number on Every Stacked Left/Right Slat */}
                  {!isMain && !isMobile && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-10 text-center">
                      <span className="text-xs font-semibold text-white/80 transition group-hover:text-white">
                        {idx + 1}
                      </span>
                    </div>
                  )}

                  {/* Vivid Center-Outward 4-Second Loading Bar on Active Card */}
                  {isMain && autoPlayActive && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[4px] bg-white/20">
                      <motion.div
                        key={`strip-glow-${activeIndex}-${autoPlayActive}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: AUTO_ADVANCE_MS / 1000, ease: "linear" }}
                        style={{ transformOrigin: "center center" }}
                        className="h-full w-full bg-gradient-to-r from-[#22A7E0] via-[#FFFFFF] to-[#22A7E0] shadow-[0_0_14px_rgba(34,167,224,0.95)] blur-[0.2px]"
                      />
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Mobile Touch-Friendly 1..10 Quick Selector (replaces narrow <10px slats on < 640px) */}
          <div
            role="group"
            aria-label={locale === "id" ? "Pilih layanan 1 sampai 10" : "Select service 1 to 10"}
            className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:hidden"
          >
            {services.map((service, idx) => {
              const isMain = idx === activeIndex;
              return (
                <button
                  key={`mob-srv-${service.id}`}
                  type="button"
                  onClick={() => handleCardClick(idx)}
                  aria-label={`${idx + 1}. ${service.title}`}
                  aria-current={isMain ? "true" : undefined}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                    isMain
                      ? "ndu-gradient-primary text-white shadow-xs"
                      : "border border-slate-200 bg-white text-[#0B2C5F] hover:border-[#0D62B2]/40"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* =========================================================
              CLEAN EDITORIAL CAPTION ROW + ACTION BUTTON
             ========================================================= */}
          <div className="mt-6 flex flex-col items-start justify-between gap-5 border-t border-slate-200/80 pt-6 md:flex-row md:items-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={`${activeService.id}-${locale}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.24, ease: EXECUTIVE_EASE }}
                className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]"
              >
                <strong className="font-bold text-[#0B2C5F]">
                  {activeService.title}.
                </strong>{" "}
                {activeService.description[locale]}
              </motion.p>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              className="group inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold tracking-wide text-[#0B2C5F] shadow-xs transition hover:border-[#0B2C5F] hover:bg-[#0B2C5F] hover:text-white active:scale-98 sm:text-[13px]"
            >
              <span>
                {isExpanded
                  ? locale === "id"
                    ? "Tutup detail"
                    : "Close details"
                  : locale === "id"
                    ? "Lihat layanan"
                    : "View service"}
              </span>
              {isExpanded ? (
                <X className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              )}
            </button>
          </div>

          {/* =========================================================
              EXPANDABLE FULL SERVICE DETAIL DRAWER
             ========================================================= */}
          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.div
                key={`detail-${activeService.id}`}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.48, ease: EXECUTIVE_EASE }}
                className="overflow-hidden"
              >
                <div className="mt-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_22px_54px_-24px_rgba(11,44,95,0.16)] sm:p-8">
                  <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
                    <div className="space-y-3 lg:col-span-6">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#EBF3FA] text-xs font-extrabold text-[#0D62B2]">
                          {activeIndex + 1}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#0D62B2]">
                          {activeService.category[locale]}
                        </span>
                      </div>

                      <h4 className="text-xl font-extrabold tracking-tight text-[#0B2C5F] sm:text-2xl">
                        {activeService.title}
                      </h4>

                      <p className="text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                        {activeService.description[locale]}
                      </p>
                    </div>

                    <div className="space-y-4 lg:col-span-6">
                      <div className="rounded-xl border border-slate-100 bg-[#F8FBFF] p-5">
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0D62B2]">
                          {locale === "id"
                            ? "Ruang Lingkup & Standar Teknis"
                            : "Technical Scope & Standards"}
                        </p>
                        <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                          {activeService.highlights.map((hl) => (
                            <li
                              key={hl}
                              className="flex items-start gap-2 text-xs font-semibold text-[#0B2C5F] sm:text-sm"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22A7E0]" />
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <Link
                          href="/#inquiry"
                          onClick={() => onSelectService(activeService.title)}
                          className="ndu-gradient-primary btn-light-sweep inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold tracking-wide text-white shadow-md shadow-[#0B2C5F]/20 transition hover:brightness-110 sm:text-sm"
                        >
                          {t.inquireLink}
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => setIsExpanded(false)}
                          className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-[#0B2C5F]/40 hover:text-[#0B2C5F]"
                        >
                          {locale === "id" ? "Tutup" : "Close"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
