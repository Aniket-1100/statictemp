/**
 * EARLY ACCESS motion (loaded late, see lib/motion/lazy.ts). Without this
 * file the section is complete; the strip loop is CSS (styles/closing.css).
 *
 * Headline words slide in from the left with a slight skew that straightens
 * (700ms, expo, 70ms apart), then the copy + form column fades up.
 */
import { gsap } from "@/lib/motion/gsap";
import type { SectionSetup } from "@/lib/motion/lazy";
import { REVEAL } from "./cards";

const setup: SectionSetup<HTMLElement> = (section, { settle }) => {
  const body = section.querySelector("[data-early-body]");
  if (!body) return;
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: body, start: "top 80%", toggleActions: REVEAL } });
    tl.from(gsap.utils.toArray<HTMLElement>("[data-early-word]", body), {
      xPercent: -60,
      skewX: -14,
      autoAlpha: 0,
      transformOrigin: "0% 100%",
      duration: 0.7,
      stagger: 0.07,
      ease: "static.expo",
    }).from("[data-early-side]", { y: 24, autoAlpha: 0, duration: 0.5, ease: "static.out" }, 0.35);
    settle(tl);
  });
  return () => mm.revert();
};

export default setup;
