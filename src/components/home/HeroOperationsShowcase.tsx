"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { ArrowRight } from "lucide-react";
import { COPY, useLocale } from "@/lib/i18n";

const EXECUTIVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SLIDE_DURATION_MS = 6500;

interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  objectPosition: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "port-container",
    image: "/images/hero/hero-port-container.webp",
    alt: "PT. Neo Dinamika Usaha marine surveyor inspecting export container at port terminal",
    objectPosition: "object-[72%_20%] lg:object-[64%_18%]",
  },
  {
    id: "vessel-bunker",
    image: "/images/hero/hero-vessel-bunker.webp",
    alt: "PT. Neo Dinamika Usaha surveyors performing vessel bunker tank sounding",
    objectPosition: "object-[58%_22%] lg:object-[55%_18%]",
  },
];

interface HeroOperationsShowcaseProps {
  heroSectionRef: React.RefObject<HTMLElement | null>;
  subtitle: string;
}

/**
 * Full-Screen Editorial Hero Section
 * - Edge-to-edge 1920x1080 surveyor photography with slow Ken Burns motion
 * - Bottom-anchored architectural display typography (Plus Jakarta Sans + Instrument Serif italic)
 * - Whisper-soft pointer-tracking atmospheric glow
 * - Pure-visual Kinetic Orbital Progress Ring slide pointer controls (zero text labels)
 */
export function HeroOperationsShowcase({
  heroSectionRef,
  subtitle,
}: HeroOperationsShowcaseProps) {
  const { locale } = useLocale();
  const t = COPY[locale].hero;

  const [activeIdx, setActiveIdx] = useState(0);
  const [pointerInside, setPointerInside] = useState(false);

  // Smooth spring cursor coordinates for subtle atmospheric hero light bloom
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 90, damping: 24 });
  const smoothY = useSpring(rawY, { stiffness: 90, damping: 24 });
  const cursorGlow = useMotionTemplate`radial-gradient(520px circle at ${smoothX}px ${smoothY}px, rgba(125, 211, 252, 0.11), transparent 72%)`;

  const goNext = useCallback(() => {
    setActiveIdx((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setTimeout(() => {
      goNext();
    }, SLIDE_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [activeIdx, goNext]);

  function handlePointerMove(e: React.MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    rawX.set(e.clientX - rect.left);
    rawY.set(e.clientY - rect.top);
  }

  const activeSlide = HERO_SLIDES[activeIdx];

  const headlineLines =
    locale === "id"
      ? [
          { text: "Survei Maritim", accent: null },
          { text: "& Kargo", accent: "Independen" },
          { text: "di Seluruh Indonesia.", accent: null },
        ]
      : [
          { text: "Independent Marine", accent: null },
          { text: "& Cargo", accent: "Surveying" },
          { text: "Across Indonesia.", accent: null },
        ];

  return (
    <section
      ref={heroSectionRef}
      onMouseEnter={() => setPointerInside(true)}
      onMouseMove={handlePointerMove}
      onMouseLeave={() => setPointerInside(false)}
      className="relative flex min-h-[760px] flex-col justify-end overflow-hidden bg-[#041128] pb-32 pt-40 text-white sm:min-h-[96vh] lg:min-h-[106vh] lg:pb-40 xl:min-h-[110vh]"
    >
      {/* =========================================================
          1. FULL-BLEED 1920x1080 PHOTOGRAPHY LAYER + KEN BURNS MOTION
         ========================================================= */}
      <div className="hero-parallax-visual pointer-events-none absolute -inset-y-12 inset-x-0 z-0 overflow-hidden bg-[#041128]">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.35, ease: EXECUTIVE_EASE }}
            className="absolute inset-0"
          >
            <motion.img
              src={activeSlide.image}
              alt={activeSlide.alt}
              fetchPriority={activeIdx === 0 ? "high" : undefined}
              initial={{ scale: 1.0 }}
              animate={{ scale: 1.055 }}
              transition={{ duration: SLIDE_DURATION_MS / 1000 + 1.6, ease: "linear" }}
              className={`h-full w-full object-cover ${activeSlide.objectPosition}`}
            />
          </motion.div>
        </AnimatePresence>

        {/* Cinematic Photographic Scrim: clear open sky & bright surveyor, rich contrast at bottom-left */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#041128]/92 via-[#061A3B]/42 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#041128]/60 via-[#061A3B]/18 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#041128]/35 via-transparent to-transparent"
        />
      </div>

      {/* Subtle Pointer-Tracking Atmospheric Optical Glow */}
      <motion.div
        aria-hidden="true"
        style={{ background: cursorGlow }}
        animate={{ opacity: pointerInside ? 1 : 0 }}
        transition={{ duration: 0.45 }}
        className="pointer-events-none absolute inset-0 z-[5] hidden lg:block"
      />

      {/* =========================================================
          2. BOTTOM-ANCHORED ARCHITECTURAL EDITORIAL CONTENT (WIDE CANVAS)
         ========================================================= */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-14">
        {/* Sculpted Editorial Display Headline (Refined Compact Scale so Photo Dominates) */}
        <h1
          key={`hero-h1-${locale}`}
          className="max-w-3xl text-3xl font-medium leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.45rem] xl:text-[3.85rem]"
        >
          {headlineLines.map((line, i) => (
            <span key={line.text} className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "112%", opacity: 0.01 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{
                  duration: 1.05,
                  delay: 0.1 + i * 0.14,
                  ease: EXECUTIVE_EASE,
                }}
                className="block will-change-transform"
              >
                {line.text}
                {line.accent && (
                  <>
                    {" "}
                    <span className="font-editorial text-[1.12em] font-normal italic tracking-[-0.01em] text-[#BCE6FF]">
                      {line.accent}
                    </span>
                  </>
                )}
              </motion.span>
            </span>
          ))}
        </h1>

        {/* Architectural Hairline Rule */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 1.1, delay: 0.55, ease: EXECUTIVE_EASE }}
          style={{ transformOrigin: "left center" }}
          className="mt-6 h-px w-full bg-white/20 sm:mt-7"
        />

        {/* Baseline Row: Editorial Lead Copy + Simple Unified Action Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.68, ease: EXECUTIVE_EASE }}
          className="mt-5 flex flex-col justify-between gap-5 lg:mt-6 lg:flex-row lg:items-center"
        >
          {/* Concise Editorial Lead Copy */}
          <p className="max-w-lg text-xs font-light leading-[1.7] text-white/85 sm:text-sm lg:text-[14.5px]">
            {subtitle}
          </p>

          {/* Unified Corporate Action Capsule (Responsive Pill on Desktop, Balanced Capsule on Mobile) */}
          <div className="inline-flex w-full items-stretch gap-1.5 rounded-2xl border border-white/85 bg-white/95 p-1.5 shadow-[0_20px_48px_-14px_rgba(4,17,40,0.5)] sm:w-fit sm:items-center sm:rounded-full">
            <Link
              href="/#inquiry"
              className="ndu-gradient-primary btn-light-sweep group inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold tracking-wide text-white shadow-md shadow-[#0B2C5F]/20 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2 sm:flex-initial sm:rounded-full sm:px-6 sm:text-[13px]"
            >
              <span>{t.primaryCta}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>

            <Link
              href="/#services"
              className="group inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold tracking-wide text-[#0B2C5F] transition hover:bg-[#EBF3FA] hover:text-[#0D62B2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] sm:flex-initial sm:rounded-full sm:px-5 sm:text-[13px]"
            >
              <span>{t.secondaryCta}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#0D62B2] transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </motion.div>
      </div>

      {/* =========================================================
          3. LOADING PROGRESS BAR (Aligned Cleanly Above Floating Impact Card)
         ========================================================= */}
      <div
        aria-label="Hero slide progress"
        className="absolute inset-x-0 bottom-[74px] z-20 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-14"
      >
        <div className="flex w-full items-center gap-2.5">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIdx;
            const isPassed = idx < activeIdx;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Slide ${idx + 1}`}
                aria-current={isActive ? "true" : undefined}
                className="group relative flex-1 cursor-pointer rounded-full py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC] focus-visible:ring-offset-2 focus-visible:ring-offset-[#041128]"
              >
                <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-white/20 transition-colors group-hover:bg-white/35">
                  {isActive && (
                    <motion.span
                      key={`hero-bar-${activeIdx}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: SLIDE_DURATION_MS / 1000, ease: "linear" }}
                      style={{ transformOrigin: "left center" }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#22A7E0] via-[#7DD3FC] to-white shadow-[0_0_12px_rgba(125,211,252,0.85)]"
                    />
                  )}
                  {isPassed && <span className="absolute inset-0 rounded-full bg-white/65" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
