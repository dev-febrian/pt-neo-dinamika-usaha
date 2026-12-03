"use client";

import React, { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface WordRevealHeadingProps {
  id?: string;
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  immediate?: boolean;
  delay?: number;
  stagger?: number;
}

/**
 * GSAP + ScrollTrigger Word-by-Word Masked Heading Reveal.
 * Calibrated for unhurried, deliberate executive cadence with clean descender clearance.
 */
export function WordRevealHeading({
  id,
  text,
  as = "h2",
  className = "",
  immediate = false,
  delay = 0.08,
  stagger = 0.095,
}: WordRevealHeadingProps) {
  const containerRef = useRef<HTMLHeadingElement | null>(null);
  const words = useMemo(() => text.trim().split(/\s+/).filter(Boolean), [text]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const wordEls = el.querySelectorAll<HTMLElement>(".gsap-word-inner");
      if (wordEls.length === 0) return;

      gsap.set(wordEls, {
        yPercent: 115,
        opacity: 0,
        rotateX: 8,
        transformOrigin: "0% 100%",
      });

      if (immediate) {
        gsap.to(wordEls, {
          yPercent: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.72,
          delay: Math.min(delay, 0.04),
          stagger: Math.min(stagger, 0.045),
          ease: "expo.out",
          clearProps: "transform",
        });
      } else {
        gsap.to(wordEls, {
          yPercent: 0,
          opacity: 1,
          rotateX: 0,
          duration: 1.05,
          delay,
          stagger,
          ease: "expo.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            end: "bottom 20%",
            toggleActions: "play none none none",
            once: true,
          },
        });
      }
    }, el);

    return () => ctx.revert();
  }, [text, immediate, delay, stagger]);

  const Tag = as;

  return (
    <Tag id={id} ref={containerRef} className={className} aria-label={text}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom pb-[0.16em] -mb-[0.16em]"
          aria-hidden="true"
        >
          <span className="gsap-word-inner inline-block">
            {word}
          </span>
          {index < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </Tag>
  );
}
