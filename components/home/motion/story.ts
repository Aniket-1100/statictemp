/**
 * 03 / HOW IT'S MADE motion (loaded late, see lib/motion/lazy.ts). The section
 * is complete without this file: photo full bleed, every principle visible.
 *
 *  - ink → washed black: the collections' ink fades off the section top (scrubbed)
 *  - photo: contained (inset 8%) → full bleed, image inside at 10% parallax
 *  - reading progress: one principle "active" at a time, earlier ones dimmed,
 *    later ones waiting. States are CSS (data-state); scrolling back reverses.
 */
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import type { SectionSetup } from "@/lib/motion/lazy";

type State = "future" | "active" | "past";

const setup: SectionSetup<HTMLElement> = (section, { offscreen }) => {
  const photo = section.querySelector<HTMLElement>("[data-story-photo]");
  const grid = section.querySelector<HTMLElement>("[data-story-grid]");
  const items = gsap.utils.toArray<HTMLElement>("[data-principle]", section);

  /** Principle n is active, the ones before it past, the rest future. -1: none yet */
  const show = (n: number) =>
    items.forEach((el, i) => {
      const s: State = i < n ? "past" : i === n ? "active" : "future";
      if (el.dataset.state !== s) el.dataset.state = s;
    });
  const clear = () => items.forEach((el) => delete el.dataset.state);

  const mm = gsap.matchMedia();
  mm.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      // The text column is sticky only where it fits on screen (CSS: same query)
      sticky: "(min-width: 1024px) and (min-height: 820px)",
    },
    (ctx) => {
      const { motion, sticky } = ctx.conditions as { motion: boolean; sticky: boolean };
      if (!motion) return; // reduced motion: no expansion, no parallax, all principles at full

      offscreen(section, () => {
        gsap.fromTo(
          "[data-story-wash]",
          { opacity: 1 },
          { opacity: 0, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "top 35%", scrub: true } },
        );
      });

      if (photo) {
        offscreen(photo, () => {
          gsap.fromTo(
            "[data-story-clip]",
            { clipPath: "inset(8% 8% 8% 8%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: { trigger: photo, start: "top bottom", end: "top 15%", scrub: true },
            },
          );
          gsap.fromTo(
            "[data-story-parallax]",
            { yPercent: -4.5 },
            {
              yPercent: 4.5,
              ease: "none",
              scrollTrigger: { trigger: photo, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      }

      // Reading progress. Created only while the section is out of view, so
      // text that is already on screen is never hidden when this file arrives.
      offscreen(section, () => {
        if (sticky && grid) {
          // The text holds still while the photo scrolls: thirds of the grid's run
          const st = ScrollTrigger.create({
            trigger: grid,
            start: "top 70%",
            end: "bottom bottom",
            onUpdate: (self) => show(self.progress > 0 ? Math.min(2, Math.floor(self.progress * 3)) : -1),
          });
          show(st.progress > 0 ? Math.min(2, Math.floor(st.progress * 3)) : st.scroll() > st.end ? 2 : -1);
        } else {
          // Text in normal flow: each principle activates at the reading line (60%)
          const sts = items.map((el, i) =>
            ScrollTrigger.create({
              trigger: el,
              start: "top 60%",
              onEnter: () => show(i),
              onLeaveBack: () => show(i - 1),
            }),
          );
          const y = window.scrollY;
          show(sts.filter((st) => y >= st.start).length - 1);
        }
      });

      return clear;
    },
  );
  return () => {
    mm.revert();
    clear();
  };
};

export default setup;
