"use client";

import React from "react";
import { motion } from "motion/react";
import { Award, Compass, FlaskConical, Ship, Target } from "lucide-react";
import { WordRevealHeading } from "@/components/motion/WordRevealHeading";
import { COPY, useLocale } from "@/lib/i18n";

const EXECUTIVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface AboutEditorialSectionProps {
  companyName: string;
  tagline: string;
  aboutTitleText: string;
  aboutSummaryText: string;
}

/**
 * Section #about — Fluid Editorial & Asymmetric Bento Composition
 * Enhanced with directional corporate studio lighting, ambient cerulean glows,
 * inner specular highlights, and multi-layer tinted navy elevation shadows.
 */
export function AboutEditorialSection({
  companyName,
  tagline,
  aboutTitleText,
  aboutSummaryText,
}: AboutEditorialSectionProps) {
  const { locale } = useLocale();
  const t = COPY[locale].about;

  const pillars = [
    { icon: Ship, title: t.p1Title, text: t.p1Text },
    { icon: Compass, title: t.p2Title, text: t.p2Text },
    { icon: FlaskConical, title: t.p3Title, text: t.p3Text },
  ];

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-gradient-to-b from-white via-[#FAFDFE] to-white py-20 lg:py-28"
    >
      {/* Subtle Architectural Ambient Studio Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-16 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(34,167,224,0.13)_0%,transparent_70%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 bottom-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(13,98,178,0.10)_0%,transparent_70%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* =========================================================
            PART A: ASYMMETRIC EDITORIAL NARRATIVE + FIELD PHOTOGRAPHY
           ========================================================= */}
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-6 lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
              {t.eyebrow} {companyName}
            </p>

            <WordRevealHeading
              key={`about-${locale}`}
              as="h2"
              text={aboutTitleText}
              className="text-3xl font-extrabold leading-[1.15] tracking-tight text-[#0B2C5F] sm:text-4xl lg:text-[2.6rem]"
            />

            <p className="max-w-2xl text-base leading-[1.8] text-slate-600">
              {aboutSummaryText}
            </p>

            {/* Refined Editorial Pull-Quote Commitment */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.75, ease: EXECUTIVE_EASE }}
              className="flex flex-col gap-4 border-t border-slate-200/80 pt-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0D62B2]">
                  {t.commitment}
                </p>
                <p className="font-editorial mt-1 text-2xl italic leading-snug text-[#0B2C5F] sm:text-[1.75rem]">
                  &ldquo;{tagline}&rdquo;
                </p>
              </div>
              <img
                src="/images/brand/logo-mark.webp"
                alt="NEO"
                className="h-8 w-auto shrink-0 self-start object-contain opacity-90 sm:self-center"
              />
            </motion.div>
          </div>

          {/* Sculpted Real Surveyor Field Photography with Layered Shadow & Backlight */}
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, ease: EXECUTIVE_EASE }}
            className="lg:col-span-5"
          >
            <div className="relative">
              {/* Soft Cerulean Studio Backlight Halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[40px] bg-gradient-to-tr from-[#0D62B2]/24 via-[#22A7E0]/18 to-transparent blur-2xl"
              />
              <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[30px] border border-white/80 bg-[#071E42] shadow-[0_38px_84px_-24px_rgba(11,44,95,0.38),0_16px_34px_-14px_rgba(13,98,178,0.22)] ring-1 ring-[#0B2C5F]/10">
                <img
                  src="/images/hero/hero-vessel-bunker.webp"
                  alt="PT. Neo Dinamika Usaha certified marine surveyors on vessel deck"
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
                />
                {/* Delicate Top Specular Rim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[30px] ring-1 ring-inset ring-white/25"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* =========================================================
            PART B: ASYMMETRIC HIGH-CONTRAST BENTO (VISION + MISSION)
           ========================================================= */}
        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          {/* Vision Anchor Cell — Deep Royal Navy with Dual Studio Lighting & Deep Shadow */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: EXECUTIVE_EASE }}
            className="ndu-gradient-primary relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/15 p-8 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_36px_80px_-22px_rgba(11,44,95,0.46),0_14px_32px_-12px_rgba(13,98,178,0.28)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 sm:p-10 lg:col-span-7"
          >
            {/* Ambient Internal Lighting Orbs */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(125,211,252,0.32)_0%,transparent_70%)] blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(34,167,224,0.26)_0%,transparent_70%)] blur-2xl"
            />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#BCE6FF] shadow-xs backdrop-blur-sm">
                <Target className="h-3.5 w-3.5" />
                {t.visionLabel}
              </span>

              <p className="mt-6 text-xl font-bold leading-[1.4] tracking-tight text-white drop-shadow-[0_2px_10px_rgba(4,17,40,0.25)] sm:text-2xl lg:text-[1.65rem]">
                &ldquo;{t.visionText}&rdquo;
              </p>
            </div>
          </motion.div>

          {/* Mission Cell — Luminous Sky-Mist Surface with Soft Lighting & Elevated Shadow */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, delay: 0.12, ease: EXECUTIVE_EASE }}
            className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#D4E4F7] bg-gradient-to-br from-[#F3F8FE] via-white to-[#EAF3FC] p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_28px_64px_-24px_rgba(11,44,95,0.2),0_10px_24px_-10px_rgba(13,98,178,0.11)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 sm:p-10 lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(34,167,224,0.16)_0%,transparent_70%)] blur-2xl"
            />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0D62B2] shadow-[0_6px_16px_-6px_rgba(11,44,95,0.16)] ring-1 ring-slate-200/80">
                <Award className="h-3.5 w-3.5" />
                {t.missionLabel}
              </span>

              <p className="mt-6 text-sm font-medium leading-[1.8] text-[#0B2C5F]/85 sm:text-[15.5px]">
                &ldquo;{t.missionText}&rdquo;
              </p>
            </div>
          </motion.div>
        </div>

        {/* =========================================================
            PART C: OPEN 3-PILLAR CAPABILITY STRIP WITH SCULPTED SHADOW & LIGHT
           ========================================================= */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, delay: 0.08, ease: EXECUTIVE_EASE }}
          className="mt-6 overflow-hidden rounded-[28px] border border-slate-200/85 bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_30px_70px_-26px_rgba(11,44,95,0.2),0_10px_26px_-12px_rgba(13,98,178,0.1)]"
        >
          <div className="grid divide-y divide-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="group relative overflow-hidden p-7 transition-colors duration-300 hover:bg-[#F5FAFF] sm:p-8"
              >
                {/* Soft Top-Right Ambient Hover Light */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(34,167,224,0.16)_0%,transparent_70%)] opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-100"
                />

                <div className="relative z-10">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5FC] text-[#0D62B2] shadow-[0_8px_18px_-8px_rgba(13,98,178,0.25)] transition-all duration-300 group-hover:bg-[#0B2C5F] group-hover:text-white group-hover:shadow-[0_12px_26px_-6px_rgba(11,44,95,0.45)]">
                    <pillar.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-extrabold tracking-tight text-[#0B2C5F] transition-colors group-hover:text-[#0D62B2]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.72] text-slate-600">{pillar.text}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
