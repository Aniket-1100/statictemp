"use client";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useWishlist } from "@/lib/store/wishlist";
import { useReducedMotion } from "@/lib/motion/hooks";

/** Wishlist count badge: same look and tick as the bag count. Hidden at 0. */
export function WishlistCount() {
  const count = useWishlist().length;
  const reduced = useReducedMotion();
  return (
    <>
      <span className="sr-only">, {count} saved</span>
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
