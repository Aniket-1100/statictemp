import { gsap } from "@/lib/motion/gsap";

/** Once on the way down, undone above the start, never replayed from below */
export const REVEAL = "play none none reverse";

/**
 * Contact-sheet entrance: N° ticks in first, each card slides 24px from the
 * right while its image un-crops 92% → 100%. 60ms stagger.
 */
export function cardEntrance(cards: HTMLElement[], trigger: Element) {
  const tl = gsap.timeline({ scrollTrigger: { trigger, start: "top 85%", toggleActions: REVEAL } });
  cards.forEach((card, i) => {
    const t = i * 0.06;
    tl.from(card.querySelector("[data-card-no]"), { yPercent: 110, duration: 0.35, ease: "static.out" }, t)
      .from(card, { x: 24, duration: 0.7, ease: "static.out" }, t + 0.08)
      .fromTo(
        card.querySelector("[data-card-media]"),
        { clipPath: "inset(4% 4% 4% 4%)", autoAlpha: 0 },
        { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1, duration: 0.7, ease: "static.inout" },
        t + 0.08,
      )
      .from(card.querySelectorAll(".pcard__name, .pcard__price, .swatches"), { autoAlpha: 0, duration: 0.5, ease: "static.out" }, t + 0.16);
  });
  return tl;
}
