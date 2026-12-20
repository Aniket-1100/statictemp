/**
 * FOOTER motion (loaded late, see lib/motion/lazy.ts): the STATIC wordmark's
 * letters rise one by one as the page reaches its end (scrubbed, reversible).
 * Without this file (or with reduced motion) the wordmark simply sits there.
 */
import { gsap } from "@/lib/motion/gsap";
import type { SectionSetup } from "@/lib/motion/lazy";

const setup: SectionSetup<HTMLElement> = (footer, { offscreen }) => {
  const word = footer.querySelector<HTMLElement>("[data-foot-word]");
  if (!word) return;
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    offscreen(word, () => {
      gsap.fromTo(
        gsap.utils.toArray<HTMLElement>("[data-foot-letter]", word),
        { yPercent: 100 },
        {
          yPercent: 0,
          ease: "none",
          stagger: 0.12,
          scrollTrigger: { trigger: word, start: "top bottom", end: "bottom bottom", scrub: true },
        },
      );
    });
  });
  return () => mm.revert();
};

export default setup;
