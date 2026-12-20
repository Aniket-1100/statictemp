"use client";
/**
 * Single place where GSAP plugins are registered (client only).
 * Import gsap / ScrollTrigger / SplitText from here, never from "gsap" directly,
 * so plugins are always registered before use.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { EASE } from "./tokens";

let registered = false;

if (typeof window !== "undefined" && !registered) {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  // Named custom eases so tweens can use ease: "out" | "inout" | "expo"
  gsap.registerEase("static.out", makeBezier(EASE.out));
  gsap.registerEase("static.inout", makeBezier(EASE.inout));
  gsap.registerEase("static.expo", makeBezier(EASE.expo));
  gsap.defaults({ ease: "static.out", duration: 0.5 });
  registered = true;
}

/** Cubic-bezier → easing function (Newton-Raphson on x, like CSS). */
function makeBezier([x1, y1, x2, y2]: readonly [number, number, number, number]) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const slopeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-5) break;
      const d = slopeX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    return sampleY(t);
  };
}

export { gsap, ScrollTrigger, SplitText };
