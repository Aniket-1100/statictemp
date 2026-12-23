"use client";
/**
 * Per-section motion, loaded late.
 *
 * Sections below the hero render complete and visible without their
 * animation code. Each one's GSAP setup is a separate chunk, imported with
 * import() only when the section comes within one screen of the viewport.
 *
 * Loading late must never make visible content jump. setup() receives helpers:
 *  - settle(tl): a reveal whose trigger point has already been passed, or
 *    whose trigger is already on screen (deep link, restored scroll, a fast
 *    fling), is jumped to its end state in the same task, so content that was
 *    visible is never hidden;
 *  - offscreen(el, fn): scrubbed effects are created only while `el` is out
 *    of view, so their first rendered value never appears as a jump;
 *  - later(fn): async work (after fonts load) recorded in the same context.
 */
import { useEffect, type RefObject } from "react";
import { gsap } from "./gsap";

export type MotionHelpers = {
  settle: (tl: gsap.core.Animation) => void;
  offscreen: (el: Element, fn: () => void) => void;
  /** Run async work (after fonts load) inside the section's context, so revert() undoes it */
  later: (fn: () => void) => void;
};
export type SectionSetup<T extends HTMLElement> = (el: T, h: MotionHelpers) => void | (() => void);
type Loader<T extends HTMLElement> = () => Promise<{ default: SectionSetup<T> }>;

const inView = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
};

/** Runs `fn` once `el` comes within one screen (vertically) of the viewport. */
export function whenNear(el: Element, fn: () => void): () => void {
  if (!("IntersectionObserver" in window)) {
    fn();
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        fn();
      }
    },
    { rootMargin: "100% 0px 100% 0px" },
  );
  io.observe(el);
  return () => io.disconnect();
}

export function useSectionMotion<T extends HTMLElement>(ref: RefObject<T | null>, load: Loader<T>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let dead = false;
    let ctx: gsap.Context | null = null;
    const observers: IntersectionObserver[] = [];

    const helpers: MotionHelpers = {
      settle(tl) {
        const st = (tl as gsap.core.Timeline).scrollTrigger;
        if (!st) return;
        // passed, or already on screen: show the end state, never hide it
        if (window.scrollY >= st.start || (st.trigger && inView(st.trigger))) tl.progress(1);
      },
      offscreen(target, fn) {
        if (!inView(target)) {
          fn();
          return;
        }
        const io = new IntersectionObserver((entries) => {
          if (entries.some((e) => !e.isIntersecting)) {
            io.disconnect();
            // keep everything inside the section's context, for revert()
            ctx?.add(fn);
          }
        });
        io.observe(target);
        observers.push(io);
      },
      later(fn) {
        if (!dead) ctx?.add(fn);
      },
    };

    // Fetch nearby chunks early. Avoid building off-screen ScrollTriggers
    // during the hero entrance when the visitor hasn't started scrolling.
    const events = new AbortController();
    const stop = whenNear(el, () => {
      load().then(({ default: setup }) => {
        if (dead) return;
        const mount = () => {
          if (!dead) ctx = gsap.context(() => setup(el, helpers), el);
        };
        if (window.scrollY === 0 && !inView(el)) {
          window.addEventListener("scroll", mount, { once: true, passive: true, signal: events.signal });
        } else mount();
      });
    });

    return () => {
      dead = true;
      events.abort();
      stop();
      observers.forEach((o) => o.disconnect());
      ctx?.revert();
    };
  }, [ref, load]);
}
