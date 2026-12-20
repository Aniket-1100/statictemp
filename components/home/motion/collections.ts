/**
 * COLLECTIONS motion (loaded late, see lib/motion/lazy.ts). The panels are
 * fully visible without this file.
 */
import { gsap, SplitText } from "@/lib/motion/gsap";
import { fontsReady } from "@/lib/motion/hooks";
import type { SectionSetup } from "@/lib/motion/lazy";
import { REVEAL } from "./cards";

const setup: SectionSetup<HTMLElement> = (section, { settle, offscreen, later }) => {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    offscreen(section, () => {
      // Photos settle from 1.15 → 1 (scrubbed)
      gsap.utils.toArray<HTMLElement>("[data-col-scale]", section).forEach((el) => {
        gsap.fromTo(
          el,
          { scale: 1.15 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "top top", scrub: true } },
        );
      });
      // Left text block rises faster than the right one
      gsap.utils.toArray<HTMLElement>("[data-col-text]", section).forEach((el, i) => {
        gsap.fromTo(
          el,
          { y: i === 0 ? 120 : 48 },
          { y: 0, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "top 20%", scrub: true } },
        );
      });
    });

    // Names: vertical letter mask, 50ms stagger
    const names = gsap.utils.toArray<HTMLElement>("[data-col-name]", section);
    const letters = () => {
      const splits = names.map((name) => {
        const split = SplitText.create(name, { type: "lines,chars", mask: "lines" });
        settle(
          gsap.from(split.chars, {
            yPercent: 110,
            duration: 0.7,
            stagger: 0.05,
            ease: "static.expo",
            scrollTrigger: { trigger: name, start: "top 90%", toggleActions: REVEAL },
          }),
        );
        return split;
      });
      return () => splits.forEach((s) => s.revert());
    };
    if (document.fonts?.status === "loaded") return letters();
    let undo: (() => void) | undefined;
    fontsReady().then(() => later(() => (undo = letters())));
    return () => undo?.();
  });
  return () => mm.revert();
};

export default setup;
