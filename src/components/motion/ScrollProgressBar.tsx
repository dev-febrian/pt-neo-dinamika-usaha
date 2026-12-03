"use client";

import React from "react";
import { motion, useScroll, useSpring } from "motion/react";

/**
 * Ultra-thin 2.5px 3-color corporate gradient scroll progress bar pinned to the top viewport edge.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="ndu-gradient-primary fixed inset-x-0 top-0 z-[60] h-[2.5px] origin-left"
    />
  );
}
