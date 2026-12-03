"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  Check,
  ClipboardCheck,
  Compass,
  FileBadge2,
  FlaskConical,
} from "lucide-react";
import { WordRevealHeading } from "@/components/motion/WordRevealHeading";

export interface TimelineStep {
  title: string;
  description: string;
  tags?: string[];
}

export interface PathToResilienceOrbitalTimelineProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  localeKey?: string;
  steps?: TimelineStep[];
}

const STEP_ICONS = [ClipboardCheck, Compass, FlaskConical, FileBadge2];

const defaultSteps: TimelineStep[] = [
  {
    title: "24/7 Rapid Dispatch & Scope Confirmation",
    description:
      "Submit your vessel ETA, port terminal, and cargo details for immediate certified surveyor assignment.",
  },
  {
    title: "Independent On-Site Inspection & Supervision",
    description:
      "Qualified marine surveyors execute calibrated field measurements directly at berth or anchorage.",
  },
  {
    title: "Technical Verification & Laboratory Testing",
    description:
      "Measurements and cargo samples undergo dual-layer QA and standardized ASTM/ISO laboratory testing.",
  },
  {
    title: "Timely Official Certificate & Report Issuance",
    description:
      "Receive accurate, auditable survey reports and official certificates on time for trade settlement.",
  },
];

/**
 * Scroll-Driven Corporate Vertical Timeline (`#protocol`)
 * - Pure editorial sticky left column (clean typography, no redundant widget box)
 * - Exact measured rail geometry from Node 1 center to final Node center so the line
 *   ALWAYS connects 100% cleanly through Step 3 -> Step 4 on every viewport size
 * - Starts early as Step 1 enters the lower screen (`start 86%`) and reaches 100%
 *   while Step 4 is clearly in view (`end 72%`), smoothed with a gentle unhurried spring
 */
export default function PathToResilienceOrbitalTimeline({
  id = "protocol",
  eyebrow = "Assurance Protocol",
  title = "Four-Stage Independent Inspection Protocol",
  subtitle = "A clear, auditable operational sequence keeping vessel schedules, field precision, and official certification seamlessly aligned.",
  localeKey = "default",
  steps = defaultSteps,
}: PathToResilienceOrbitalTimelineProps) {
  const listRef = useRef<HTMLOListElement | null>(null);
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reachedCount, setReachedCount] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [railBounds, setRailBounds] = useState<{ top: number; height: number } | null>(null);

  const stepCount = Math.max(1, steps.length);

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setReachedCount(stepCount);
        setActiveIndex(stepCount - 1);
        setProgressPct(100);
      }
    };
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, [stepCount]);

  // Measure exact midpoint of First Node -> midpoint of Last Node so rail always reaches Step 4 center
  useLayoutEffect(() => {
    const listEl = listRef.current;
    if (!listEl) return;

    const measure = () => {
      const first = itemRefs.current[0];
      const last = itemRefs.current[stepCount - 1];
      if (!first || !last) return;

      const topCenter = first.offsetTop + first.offsetHeight / 2;
      const bottomCenter = last.offsetTop + last.offsetHeight / 2;
      const height = Math.max(0, bottomCenter - topCenter);

      setRailBounds((prev) =>
        prev && Math.abs(prev.top - topCenter) < 1 && Math.abs(prev.height - height) < 1
          ? prev
          : { top: topCenter, height }
      );
    };

    measure();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(measure);
      ro.observe(listEl);
      itemRefs.current.forEach((el) => {
        if (el) ro.observe(el);
      });
      return () => ro.disconnect();
    }

    window.addEventListener("resize", measure, { passive: true });
    return () => window.removeEventListener("resize", measure);
  }, [stepCount, localeKey]);

  // Starts immediately as Step 1 enters the bottom of the viewport (96%) and completes cleanly at Step 4 (78%)
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 96%", "end 78%"],
  });

  // High-water mark: only moves forward as user scrolls down (strictly plays 1x, never reverses on scroll-up)
  const maxProgress = useMotionValue(0);

  useMotionValueEvent(scrollYProgress, "change", (raw) => {
    if (reducedMotion) return;
    const clamped = Math.max(0, Math.min(1, raw));
    if (clamped > maxProgress.get()) {
      maxProgress.set(clamped);
    }
  });

  // Gentle, unhurried spring so the vertical beam glides slowly and fluidly forward only
  const smoothProgress = useSpring(maxProgress, {
    stiffness: 42,
    damping: 20,
    mass: 0.9,
  });

  const beamHeight = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (reducedMotion) return;
    const clamped = Math.max(0, Math.min(1, latest));
    const pct = Math.round(clamped * 100);
    setProgressPct((prev) => (pct > prev ? pct : prev));

    const denom = Math.max(1, stepCount - 1);
    let reached = 0;
    for (let i = 0; i < stepCount; i++) {
      const threshold = i === 0 ? 0.02 : (i / denom) * 0.96;
      if (clamped >= threshold) {
        reached = i + 1;
      }
    }
    setReachedCount((prev) => (reached > prev ? reached : prev));
    const nextActive = reached > 0 ? Math.min(stepCount - 1, reached - 1) : 0;
    setActiveIndex((prev) => (nextActive > prev ? nextActive : prev));
  });

  const isId = localeKey === "id";

  return (
    <section
      id={id}
      aria-labelledby="orbital-timeline-title"
      className="relative overflow-x-clip bg-gradient-to-b from-white via-[#FAFDFE] to-white py-20 text-[#0B1F3A] lg:py-28"
    >
      {/* Subtle Ambient Corporate Studio Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-1/2 h-[440px] w-[440px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(34,167,224,0.13)_0%,transparent_70%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-16 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(13,98,178,0.09)_0%,transparent_70%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.76fr_1.24fr] lg:items-start lg:gap-16 lg:px-8">
        {/* =========================================================
            LEFT STICKY EDITORIAL ANCHOR (Clean, Focused Corporate Typography)
           ========================================================= */}
        <div className="lg:sticky lg:top-36 lg:py-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
            {eyebrow}
          </p>
          <WordRevealHeading
            id="orbital-timeline-title"
            key={`proto-ui-${localeKey}`}
            as="h2"
            text={title}
            className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#0B2C5F] sm:text-4xl"
          />
          <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base">
            {subtitle}
          </p>
        </div>

        {/* =========================================================
            RIGHT SCROLL-DRIVEN VERTICAL TIMELINE RUNWAY
           ========================================================= */}
        <ol ref={listRef} className="relative space-y-12 sm:space-y-16">
          {/* Exact Measured Vertical Track Rail: First Node Center -> Last Node Center (Dead-Center at left-6 = 24px) */}
          <div
            aria-hidden="true"
            style={
              railBounds
                ? { top: `${railBounds.top}px`, height: `${railBounds.height}px` }
                : undefined
            }
            className={`pointer-events-none absolute left-6 w-[4px] -translate-x-1/2 rounded-full bg-slate-200/95 ${
              railBounds ? "" : "bottom-[5.5rem] top-[5.5rem]"
            }`}
          >
            {/* Scroll-Driven Glowing Corporate Gradient Beam */}
            <motion.div
              style={{ height: reducedMotion ? "100%" : beamHeight }}
              className="ndu-gradient-primary relative w-full rounded-full shadow-[0_0_20px_rgba(34,167,224,0.8)]"
            >
              {/* Luminous Leading Traveler Orb Welded to Moving Beam Tip */}
              {!reducedMotion && progressPct > 1 && progressPct < 99 && (
                <span className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-[#22A7E0] shadow-[0_0_22px_6px_rgba(34,167,224,0.95)] ring-2 ring-white" />
              )}
            </motion.div>
          </div>

          {steps.map((step, index) => {
            const Icon = STEP_ICONS[index % STEP_ICONS.length];
            const isLit = index < reachedCount;
            const isCurrent = isLit && index === activeIndex;
            const isPassed = isLit && index < activeIndex;

            return (
              <li
                key={step.title}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                className="relative pl-16 sm:pl-20"
              >
                {/* Soft Expanding Ripple Pulse on Active Stage */}
                {isCurrent && !reducedMotion && (
                  <motion.span
                    key={`pulse-${index}`}
                    aria-hidden="true"
                    initial={{ scale: 1, opacity: 0.8 }}
                    animate={{ scale: 2.25, opacity: 0 }}
                    transition={{ duration: 1.05, ease: "easeOut" }}
                    className="pointer-events-none absolute left-6 top-1/2 z-0 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#22A7E0]"
                  />
                )}

                {/* Dead-Center Circular Stage Node (x = 24px & vertical card midpoint) */}
                <span
                  className={`tabular-nums absolute left-6 top-1/2 z-10 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-sm font-extrabold ring-4 ring-white transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isLit
                      ? isCurrent
                        ? "ndu-gradient-primary scale-110 text-white shadow-[0_10px_26px_-4px_rgba(13,98,178,0.62)]"
                        : "ndu-gradient-primary scale-100 text-white shadow-[0_8px_20px_-6px_rgba(11,44,95,0.45)]"
                      : "scale-95 border-2 border-slate-300 bg-white text-slate-400 shadow-xs"
                  }`}
                >
                  {isPassed ? (
                    <Check aria-hidden="true" className="h-4.5 w-4.5" strokeWidth={2.8} />
                  ) : (
                    index + 1
                  )}
                </span>

                {/* Horizontal Bridge Connector from Node Edge (48px) to Card Left Rim */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-[48px] top-1/2 h-[2.5px] w-4 -translate-y-1/2 transition-colors duration-700 sm:w-8 ${
                    isLit
                      ? "bg-gradient-to-r from-[#22A7E0] to-[#0D62B2]/75 shadow-[0_0_10px_rgba(34,167,224,0.6)]"
                      : "bg-slate-200"
                  }`}
                />

                {/* Sculpted Corporate Editorial Step Card */}
                <div
                  className={`group relative overflow-hidden rounded-[22px] border p-5 transition-[transform,box-shadow,border-color,background-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-6 ${
                    isCurrent
                      ? "-translate-y-0.5 border-[#0D62B2]/45 bg-gradient-to-br from-white via-[#F4F9FF] to-[#E4F0FD] shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_26px_58px_-22px_rgba(11,44,95,0.28),0_8px_22px_-10px_rgba(13,98,178,0.18)]"
                      : isLit
                      ? "border-[#BFD8F6] bg-gradient-to-br from-white via-[#F7FBFF] to-[#ECF4FC] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_18px_42px_-24px_rgba(11,44,95,0.18)]"
                      : "border-slate-200/85 bg-slate-50/80 shadow-xs"
                  }`}
                >
                  {/* Ambient Cerulean Corner Radiance When Illuminated */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(34,167,224,0.22)_0%,transparent_70%)] blur-xl transition-opacity duration-700 ${
                      isLit ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  {/* Full Edge-to-Edge Vertical Brand Accent Bar on Left Rim */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-0 left-0 w-1 transition-opacity duration-700 ${
                      isLit ? "ndu-gradient-primary opacity-100" : "bg-slate-200 opacity-85"
                    }`}
                  />

                  <div className="relative z-10 flex items-start gap-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-700 ${
                        isLit
                          ? "bg-gradient-to-br from-[#0B2C5F] via-[#0D62B2] to-[#22A7E0] text-white shadow-[0_10px_22px_-8px_rgba(11,44,95,0.45)]"
                          : "bg-slate-200/85 text-slate-500"
                      }`}
                    >
                      <Icon aria-hidden="true" className="h-4.5 w-4.5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3
                          className={`text-base font-extrabold leading-snug transition-colors duration-500 sm:text-[17.5px] ${
                            isLit ? "text-[#0B2C5F]" : "text-slate-600"
                          }`}
                        >
                          {step.title}
                        </h3>
                        {isPassed && (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700 ring-1 ring-emerald-200/80">
                            {isId ? "Terverifikasi" : "Verified"}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-[1.7] text-slate-600">
                        {step.description}
                      </p>

                      {step.tags && step.tags.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {step.tags.map((tag) => (
                            <span
                              key={tag}
                              className={`rounded-full border px-3 py-0.5 text-[11px] font-semibold transition-colors duration-500 ${
                                isLit
                                  ? "border-[#CFE1F7] bg-white/95 text-[#0B2C5F] shadow-2xs"
                                  : "border-slate-200 bg-white/75 text-slate-500"
                              }`}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
