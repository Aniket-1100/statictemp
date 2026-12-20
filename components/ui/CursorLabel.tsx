"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion/gsap";

const QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * Small ink label that follows a mouse over [data-cursor] targets ("VIEW",
 * "DRAG", "SHOP"). The native cursor stays. Desktop mouse only: never shown
 * on touch devices or with reduced motion. Decorative (aria-hidden).
 */
export function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const text = textRef.current;
    if (!el || !text) return;
    const mq = window.matchMedia(QUERY);
    let off: (() => void) | null = null;

    const start = () => {
      const xTo = gsap.quickTo(el, "x", { duration: 0.25, ease: "static.out" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.25, ease: "static.out" });
      let label = "";
      let placed = false;
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const target = (e.target as Element | null)?.closest<HTMLElement>("[data-cursor]");
        const next = target?.dataset.cursor ?? "";
        const x = e.clientX + 14;
        const y = e.clientY + 14;
        if (!placed) {
          gsap.set(el, { x, y });
          placed = true;
        } else {
          xTo(x);
          yTo(y);
        }
        if (next !== label) {
          label = next;
          if (next) text.textContent = next;
          el.dataset.on = next ? "true" : "false";
        }
      };
      const hide = () => {
        label = "";
        el.dataset.on = "false";
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", hide);
      window.addEventListener("blur", hide);
      off = () => {
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", hide);
        window.removeEventListener("blur", hide);
        hide();
      };
    };

    const sync = () => {
      off?.();
      off = null;
      if (mq.matches) start();
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      off?.();
    };
  }, []);

  return (
    <div ref={ref} className="cursor-label mono" aria-hidden="true" data-on="false">
      <span ref={textRef} />
    </div>
  );
}
