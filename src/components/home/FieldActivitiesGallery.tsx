"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WordRevealHeading } from "@/components/motion/WordRevealHeading";
import { FIELD_ACTIVITIES_SLOTS } from "@/lib/company-profile";
import { COPY, useLocale } from "@/lib/i18n";

/**
 * Section #activities — Editorial Documentary Contact Sheet Gallery
 * Powered by TWO curated visual effects:
 * 1. Reveal Image Mask (GSAP ScrollTrigger clip-path aperture + inner image de-zoom)
 * 2. Gallery Scroll Animation (Dual-row opposing horizontal drift tied to vertical scroll)
 * Uses bespoke vertical close-up detail crops in monochrome navy duotone that bloom into
 * vivid full color on hover, visually distinct from the wide full-color Core Services strip.
 */
export function FieldActivitiesGallery() {
  const { locale } = useLocale();
  const t = COPY[locale].activities;
  const sectionRef = useRef<HTMLElement>(null);

  const topRow = FIELD_ACTIVITIES_SLOTS.slice(0, 5);
  const bottomRow = FIELD_ACTIVITIES_SLOTS.slice(5, 10);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // 1. REVEAL IMAGE MASK on every gallery frame
      const masks = gsap.utils.toArray<HTMLElement>(".activity-mask-frame");
      masks.forEach((frame, idx) => {
        const inner = frame.querySelector<HTMLElement>(".activity-mask-inner");

        gsap.fromTo(
          frame,
          { clipPath: "inset(16% 0% 16% 0% round 16px)", opacity: 0.4 },
          {
            clipPath: "inset(0% 0% 0% 0% round 16px)",
            opacity: 1,
            duration: 1.25,
            delay: (idx % 5) * 0.08,
            ease: "expo.out",
            scrollTrigger: {
              trigger: frame,
              start: "top 88%",
              once: true,
            },
          }
        );

        if (inner) {
          gsap.fromTo(
            inner,
            { scale: 1.14 },
            {
              scale: 1,
              duration: 1.45,
              delay: (idx % 5) * 0.08,
              ease: "expo.out",
              scrollTrigger: {
                trigger: frame,
                start: "top 88%",
                once: true,
              },
            }
          );
        }
      });

      // 2. GALLERY ENTRANCE ANIMATION (One-time opposing horizontal glide, never reverses on scroll-up)
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        gsap.fromTo(
          ".gallery-row-left",
          { xPercent: 4, opacity: 0.6 },
          {
            xPercent: 0,
            opacity: 1,
            duration: 1.35,
            ease: "expo.out",
            scrollTrigger: {
              trigger: root,
              start: "top 82%",
              once: true,
            },
          }
        );

        gsap.fromTo(
          ".gallery-row-right",
          { xPercent: -4, opacity: 0.6 },
          {
            xPercent: 0,
            opacity: 1,
            duration: 1.35,
            delay: 0.1,
            ease: "expo.out",
            scrollTrigger: {
              trigger: root,
              start: "top 78%",
              once: true,
            },
          }
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  function renderCard(act: (typeof FIELD_ACTIVITIES_SLOTS)[number], displayNum: number) {
    return (
      <div
        key={act.id}
        className="card-executive group rounded-2xl p-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5"
      >
        <div className="activity-mask-frame relative aspect-[4/4.6] w-full overflow-hidden rounded-xl bg-[#071E42]">
          <div className="activity-mask-inner h-full w-full will-change-transform">
            <img
              src={act.image}
              alt={act.title}
              loading="lazy"
              className="h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] md:grayscale md:contrast-[1.08] md:brightness-[0.95] md:group-hover:scale-[1.06] md:group-hover:grayscale-0 md:group-hover:contrast-100 md:group-hover:brightness-100"
            />
          </div>

          {/* Editorial Deep-Navy Duotone Wash on Desktop Hover Devices (full color by default on touch/mobile) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden bg-[#0B2C5F]/28 mix-blend-multiply transition-opacity duration-700 md:block md:group-hover:opacity-0"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071E42]/55 via-transparent to-transparent transition-opacity duration-500 group-hover:opacity-35"
          />

          {/* Clean Single Index Number */}
          <span className="pointer-events-none absolute bottom-2.5 left-3 text-xs font-bold text-white/90 drop-shadow-xs">
            {displayNum}
          </span>
        </div>

        <div className="px-1 pt-3 pb-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0D62B2]">
            {act.category}
          </p>
          <h3 className="mt-0.5 text-sm font-extrabold leading-snug text-[#0B2C5F] transition-colors duration-300 group-hover:text-[#0D62B2]">
            {act.title}
          </h3>
        </div>
      </div>
    );
  }

  return (
    <section
      id="activities"
      ref={sectionRef}
      className="overflow-hidden border-y border-slate-200/80 bg-[#F4F7FB] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
              {t.eyebrow}
            </p>
            <WordRevealHeading
              key={`act-${locale}`}
              as="h2"
              text={t.heading}
              className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B2C5F] sm:text-4xl"
            />
          </div>
          <p className="hidden max-w-md text-sm text-slate-600 md:block lg:text-right">
            {locale === "id"
              ? "Arahkan kursor pada setiap dokumentasi untuk melihat warna penuh aktivitas lapangan kami."
              : "Hover any documentary frame to reveal full-color field inspection details."}
          </p>
          <p className="max-w-md text-sm text-slate-600 md:hidden">
            {locale === "id"
              ? "Dokumentasi langsung kegiatan inspeksi dan survei maritim di pelabuhan Indonesia."
              : "Real-world maritime inspection and field survey documentation across Indonesian ports."}
          </p>
        </div>

        {/* Row 1 — Drifts gently Left on scroll */}
        <div className="gallery-row-left mt-10 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {topRow.map((act, i) => renderCard(act, i + 1))}
        </div>

        {/* Row 2 — Counter-drifts gently Right on scroll */}
        <div className="gallery-row-right mt-5 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {bottomRow.map((act, i) => renderCard(act, i + 6))}
        </div>
      </div>
    </section>
  );
}
