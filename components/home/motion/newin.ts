/**
 * NEW IN motion (loaded late, see lib/motion/lazy.ts). The section is fully
 * visible without this file. The rail's entrance lives in ./rail.ts.
 */
import { gsap, SplitText } from "@/lib/motion/gsap";
import { fontsReady } from "@/lib/motion/hooks";
import type { SectionSetup } from "@/lib/motion/lazy";
import { cardEntrance, REVEAL } from "./cards";

const setup: SectionSetup<HTMLElement> = (section, { settle, offscreen, later }) => {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // Page colour → paper as the hero scrolls away (scrubbed, both ways)
    offscreen(section, () => {
      gsap.fromTo(
        "[data-wash]",
        { opacity: 1 },
        {
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top bottom", end: "top 40%", scrub: true },
        },
      );
    });

    // Grid: contact-sheet entrance
    const gridEl = section.querySelector("[data-grid]");
    if (gridEl) {
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", gridEl);
      if (cards.length) settle(cardEntrance(cards, gridEl));
    }

    // Featured: 8% parallax (scrubbed) + caption lines one by one
    const photo = section.querySelector("[data-feat-photo]");
    if (photo) {
      offscreen(photo, () => {
        gsap.fromTo(
          "[data-feat-parallax]",
          { yPercent: -3.7 },
          {
            yPercent: 3.7,
            ease: "none",
            scrollTrigger: { trigger: photo, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
      settle(
        gsap.from(photo, {
          autoAlpha: 0,
          duration: 0.7,
          ease: "static.out",
          scrollTrigger: { trigger: photo, start: "top 85%", toggleActions: REVEAL },
        }),
      );
    }
    settle(
      gsap.from("[data-feat-line]", {
        y: 14,
        autoAlpha: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: "static.out",
        scrollTrigger: { trigger: "[data-feat-caption]", start: "top 85%", toggleActions: REVEAL },
      }),
    );

    // "NEW IN": word-level vertical mask reveal, 700ms
    const title = section.querySelector<HTMLElement>("[data-newin-title]")!;
    settle(
      gsap.from("[data-newin-aside] > *", {
        y: 12,
        autoAlpha: 0,
        duration: 0.5,
        stagger: 0.06,
        delay: 0.2,
        ease: "static.out",
        scrollTrigger: { trigger: title, start: "top 88%", toggleActions: REVEAL },
      }),
    );
    const words = () => {
      const split = SplitText.create(title, { type: "words", mask: "words" });
      settle(
        gsap.from(split.words, {
          yPercent: 110,
          duration: 0.7,
          stagger: 0.06,
          ease: "static.expo",
          scrollTrigger: { trigger: title, start: "top 88%", toggleActions: REVEAL },
        }),
      );
      return () => split.revert();
    };
    // Fonts are normally loaded long before this runs; split on final metrics
    if (document.fonts?.status === "loaded") return words();
    let undo: (() => void) | undefined;
    fontsReady().then(() => later(() => (undo = words())));
    return () => undo?.();
  });
  return () => mm.revert();
};

export default setup;
