"use client";

import React, { useRef, useState } from "react";
import { motion } from "motion/react";

interface MotionCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  hoverLift?: boolean;
  spotlight?: boolean;
  inHorizontalTrack?: boolean;
  onClick?: () => void;
}

const EXECUTIVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Executive Motion Card powered by `motion/react`.
 * Features unhurried entrance (0.95s), tactile hover lift (0.42s),
 * and an optional cursor-tracking specular sheen overlay.
 */
export function MotionCard({
  children,
  className = "",
  delay = 0,
  hoverLift = true,
  spotlight = true,
  inHorizontalTrack = false,
  onClick,
}: MotionCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!spotlight || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    cardRef.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      initial={inHorizontalTrack ? { opacity: 0.96, y: 14 } : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: inHorizontalTrack ? 0.05 : 0.14 }}
      transition={{
        duration: 0.95,
        delay,
        ease: EXECUTIVE_EASE,
      }}
      whileHover={
        hoverLift
          ? {
              y: -6,
              scale: 1.01,
              transition: { duration: 0.42, ease: EXECUTIVE_EASE },
            }
          : undefined
      }
      whileTap={hoverLift ? { scale: 0.992 } : undefined}
      className={`relative overflow-hidden ${className}`}
    >
      {spotlight && (
        <div
          aria-hidden="true"
          className={`card-sheen-layer pointer-events-none absolute inset-0 z-10 transition-opacity duration-500 ${
            hovered ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
      {children}
    </motion.div>
  );
}
