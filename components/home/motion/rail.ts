/**
 * Rail entrance (loaded late). Only the cards in view at that moment take
 * part: nothing animates off screen.
 */
import { gsap } from "@/lib/motion/gsap";
import type { SectionSetup } from "@/lib/motion/lazy";
import { cardEntrance } from "./cards";

const setup: SectionSetup<HTMLElement> = (rail, { settle }) => {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const cards = gsap.utils
      .toArray<HTMLElement>("[data-rail-item]", rail)
      .filter((li) => li.offsetParent !== null && li.getBoundingClientRect().left < window.innerWidth)
      .map((li) => li.querySelector<HTMLElement>("[data-card]")!);
    if (cards.length) settle(cardEntrance(cards, rail));
  });
  return () => mm.revert();
};

export default setup;
