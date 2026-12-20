"use client";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useBagCount } from "@/lib/store/bag";
import { useReducedMotion } from "@/lib/motion/hooks";

/**
 * Live bag count. Hidden at 0. The number "ticks" (old slides up, new rises)
 * when it changes — Motion for React, nothing else animates this element.
 * Screen readers get the full label via the visually-hidden text.
 */
export function BagCount() {
  const count = useBagCount();
  const reduced = useReducedMotion();
  return (
    <>
      <span className="sr-only">Bag, {count} {count === 1 ? "item" : "items"}</span>
      <AnimatePresence initial={false}>
        {count > 0 && (
          <m.span
            key="badge"
            className="bag-count"
            aria-hidden="true"
            initial={reduced ? false : { scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={reduced ? undefined : { scale: 0.4, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <m.span
                key={count}
                className="bag-count__num"
                initial={reduced ? false : { y: "100%" }}
                animate={{ y: 0 }}
                exit={reduced ? undefined : { y: "-100%" }}
                transition={{ type: "spring", stiffness: 520, damping: 30, mass: 0.6 }}
              >
                {count}
              </m.span>
            </AnimatePresence>
          </m.span>
        )}
      </AnimatePresence>
    </>
  );
}
