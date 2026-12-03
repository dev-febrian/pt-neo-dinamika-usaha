"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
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
const TOTAL_TIMELINE_MS = 4500;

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
 * Corporate-themed Vertical Step Timeline in /components/ui
 * - Powered by IntersectionObserver + Framer Motion (100% immune to Lenis/ScrollTrigger offset drift).
 * - All 4 steps stay readable from the start (dormant muted state, never hidden text).
 * - Triggers ONCE the moment Step 1 enters the center band of the viewport:
 *   a glowing 4px corporate gradient beam with a luminous leading orb flows smoothly
 *   down the vertical rail over 4.5s, sequentially igniting Nodes 1 -> 4 with ripple pulses
 *   and illuminating each gradient card permanently (never reverses on scroll-up).
 */
export default function PathToResilienceOrbitalTimeline({
  id = "protocol",
  eyebrow = "Assurance Protocol",
  title = "Four-Stage Independent Inspection Protocol",
  subtitle = "A clear, auditable operational sequence keeping vessel schedules, field precision, and official certification seamlessly aligned.",
  localeKey = "default",
  steps = defaultSteps,
}: PathToResilienceOrbitalTimelineProps) {
  const firstStepRef = useRef<HTMLLIElement | null>(null);
  const [started, setStarted] = useState(false);
  const [litStep, setLitStep] = useState(0);
  const [finished, setFinished] = useState(false);

  // Trigger ONCE when Step 1 enters the middle portion of the viewport
  useEffect(() => {
    if (started) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setStarted(true);
      setLitStep(steps.length);
      setFinished(true);
      return;
    }

    const node = firstStepRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setStarted(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setStarted(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        // Ignores the bottom 36% of viewport so animation waits until Step 1 reaches mid-screen
        rootMargin: "0px 0px -36% 0px",
        threshold: 0.15,
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [started, steps.length]);

  // Sequentially ignite Step 1 -> Step 2 -> Step 3 -> Step 4 in exact sync with the 4.5s rail beam
  const stepCount = Math.max(1, steps.length);

  useEffect(() => {
    if (!started || finished) return;

    const timers: number[] = [];

    for (let idx = 0; idx < stepCount; idx++) {
      const delayMs =
        stepCount === 1
          ? 0
          : Math.round((idx / (stepCount - 1)) * TOTAL_TIMELINE_MS);
      const t = window.setTimeout(() => {
        setLitStep((prev) => Math.max(prev, idx + 1));
      }, delayMs);
      timers.push(t);
    }

    const endTimer = window.setTimeout(() => {
      setFinished(true);
    }, TOTAL_TIMELINE_MS + 350);
    timers.push(endTimer);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [started, finished, stepCount]);

  return (
    <section
      id={id}
      aria-labelledby="orbital-timeline-title"
      className="relative overflow-x-clip bg-gradient-to-b from-white via-[#FAFDFE] to-white py-20 text-[#0B1F3A] lg:py-24"
    >
      {/* Subtle Ambient Corporate Studio Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(34,167,224,0.13)_0%,transparent_70%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-12 h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(13,98,178,0.09)_0%,transparent_70%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.76fr_1.24fr] lg:items-start lg:gap-16 lg:px-8">
        {/* Left Editorial Anchor Column */}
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

        {/* Right Timeline Column: Shared Mathematical X-Center (left-6 = 24px) */}
        <ol className="relative space-y-9 sm:space-y-11">
          {/* Vertical Rail Track Spanning First Node Center to Last Node Center */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[4.75rem] left-6 top-[4.75rem] w-[4px] -translate-x-1/2 rounded-full bg-slate-200/95"
          >
            {/* Flowing Corporate Gradient Beam (Grows Smoothly 0% -> 100% over 4.5s) */}
            <motion.div
              initial={{ height: "0%" }}
              animate={{ height: started ? "100%" : "0%" }}
              transition={{ duration: TOTAL_TIMELINE_MS / 1000, ease: "linear" }}
              className="ndu-gradient-primary relative w-full rounded-full shadow-[0_0_18px_rgba(34,167,224,0.85)]"
            >
              {/* Luminous Leading Traveler Orb Welded to the Tip of the Beam */}
              {started && !finished && (
                <span className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-[#22A7E0] shadow-[0_0_20px_6px_rgba(34,167,224,0.95)] ring-2 ring-white" />
              )}
            </motion.div>
          </div>

          {steps.map((step, index) => {
            const Icon = STEP_ICONS[index % STEP_ICONS.length];
            const isLit = litStep >= index + 1;

            return (
              <li
                key={step.title}
                ref={index === 0 ? firstStepRef : undefined}
                className="relative pl-16 sm:pl-20"
              >
                {/* One-Shot Expanding Cerulean Ripple Ring When Beam Hits This Node */}
                {isLit && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 1, opacity: 0.85 }}
                    animate={{ scale: 2.35, opacity: 0 }}
                    transition={{ duration: 1.05, ease: "easeOut" }}
                    className="pointer-events-none absolute left-6 top-1/2 z-0 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#22A7E0]"
                  />
                )}

                {/* Circular Number Node: Dead-Center on Vertical Rail (left-6) & Vertically Centered with Card (top-1/2) */}
                <span
                  className={`absolute left-6 top-1/2 z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-sm font-extrabold ring-4 ring-white transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isLit
                      ? "ndu-gradient-primary scale-110 text-white shadow-[0_8px_24px_-4px_rgba(13,98,178,0.6)]"
                      : "border-2 border-slate-300 bg-white text-slate-400 shadow-xs"
                  }`}
                >
                  {index + 1}
                </span>

                {/* Horizontal Connector Line from Node Edge (46px) to Card Edge */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-[46px] top-1/2 h-[2.5px] w-4.5 -translate-y-1/2 transition-all duration-700 sm:w-8.5 ${
                    isLit
                      ? "bg-gradient-to-r from-[#22A7E0] to-[#0D62B2]/70 shadow-[0_0_10px_rgba(34,167,224,0.6)]"
                      : "bg-slate-200"
                  }`}
                />

                {/* Sculpted Luminous Gradient Step Card (Always Readable, Illuminates When Timeline Reaches It) */}
                <div
                  className={`group relative overflow-hidden rounded-[22px] border p-5 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 sm:p-6 ${
                    isLit
                      ? "border-[#BFD8F6] bg-gradient-to-br from-white via-[#F4F9FF] to-[#E5F0FC] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_22px_50px_-22px_rgba(11,44,95,0.24),0_6px_18px_-8px_rgba(13,98,178,0.14)] hover:border-[#0D62B2]/50"
                      : "border-slate-200/80 bg-slate-50/80 shadow-xs"
                  }`}
                >
                  {/* Soft Ambient Corner Radiance (Blooms When Lit) */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(34,167,224,0.2)_0%,transparent_70%)] blur-xl transition-opacity duration-700 ${
                      isLit ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  {/* Full Edge-to-Edge Vertical Brand Accent Bar on Left Rim */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-0 left-0 w-1 transition-all duration-700 ${
                      isLit ? "ndu-gradient-primary opacity-100" : "bg-slate-200 opacity-80"
                    }`}
                  />

                  <div className="relative z-10 flex items-start gap-4">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-700 ${
                        isLit
                          ? "bg-gradient-to-br from-[#0B2C5F] via-[#0D62B2] to-[#22A7E0] text-white shadow-[0_10px_20px_-8px_rgba(11,44,95,0.45)]"
                          : "bg-slate-200/80 text-slate-500"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`text-base font-extrabold leading-snug transition-colors duration-500 sm:text-[17px] ${
                          isLit ? "text-[#0B2C5F]" : "text-slate-600"
                        }`}
                      >
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-[1.68] text-slate-600">
                        {step.description}
                      </p>

                      {step.tags && step.tags.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {step.tags.map((tag) => (
                            <span
                              key={tag}
                              className={`rounded-full border px-3 py-0.5 text-[11px] font-semibold transition-colors duration-500 ${
                                isLit
                                  ? "border-[#CFE1F7] bg-white/95 text-[#0B2C5F] shadow-2xs"
                                  : "border-slate-200 bg-white/70 text-slate-500"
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
