"use client";
import { LazyMotion, domAnimation } from "motion/react";

/**
 * Motion for React, loaded lean: components use `m.*` (from "motion/react-m")
 * and only the domAnimation feature set ships. Motion handles small component
 * transitions (bag tick, mobile menu); GSAP owns the hero sequences.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      {children}
    </LazyMotion>
  );
}
