"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { pad2 } from "@/lib/format";
import { ProductCard } from "@/components/product/ProductCard";
import { useSectionMotion, whenNear } from "@/lib/motion/lazy";
import { useLatest } from "@/lib/motion/hooks";

const loadMotion = () => import("./motion/rail");

type Props = {
  items: Product[];
  /** The first N items are only shown on phones (they sit in the grid above on larger screens) */
  phoneOnly: number;
  /** Total shown in the counter ("05 / 12") */
  total: number;
  label: string;
};

const SIZES = "(min-width: 1024px) 22vw, (min-width: 768px) 36vw, 78vw";

/**
 * Horizontal rail. Native scrolling with scroll-snap (touch swipes, trackpads,
 * keyboard); a mouse can also drag it, with momentum, then it snaps to the
 * nearest card. Counter = N° of the first card in view.
 */
export function Rail({ items, phoneOnly, total, label }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(items[phoneOnly]?.index ?? 1);
  const [edges, setEdges] = useState({ start: true, end: false });

  const visibleItems = useCallback(() => {
    const track = trackRef.current;
    if (!track) return [] as HTMLElement[];
    return Array.from(track.querySelectorAll<HTMLElement>("[data-rail-item]")).filter((el) => el.offsetParent !== null);
  }, []);

  /** Item nearest to the track's start edge */
  const nearest = useCallback(() => {
    const track = trackRef.current!;
    const els = visibleItems();
    const pad = parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
    let best = 0;
    let dist = Infinity;
    els.forEach((el, i) => {
      const d = Math.abs(el.offsetLeft - pad - track.scrollLeft);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    return { els, best, pad };
  }, [visibleItems]);

  const nearestRef = useLatest(nearest);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const { els, best } = nearest();
    const max = track.scrollWidth - track.clientWidth;
    const end = track.scrollLeft >= max - 2;
    // At the far end the last cards can't reach the start edge: show the last N°
    const el = end ? els[els.length - 1] : els[best];
    if (el) setCurrent(Number(el.dataset.index));
    setEdges({ start: track.scrollLeft <= 2, end });
  }, [nearest]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(track);
    update();
    return () => {
      track.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [update]);

  // Entrance motion and mouse drag arrive as chunks when the rail is near
  useSectionMotion(trackRef, loadMotion);
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let dead = false;
    let detach: (() => void) | undefined;
    const stop = whenNear(track, () => {
      import("./motion/rail-drag").then(({ attachDrag }) => {
        if (!dead) detach = attachDrag(track, () => nearestRef.current());
      });
    });
    return () => {
      dead = true;
      stop();
      detach?.();
    };
  }, [nearestRef]);

  const go = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const { els, best, pad } = nearest();
    const i = Math.max(0, Math.min(els.length - 1, best + dir));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: els[i].offsetLeft - pad, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="rail" data-rail="">
      <div className="rail__track" ref={trackRef} role="region" aria-label={label} data-cursor="DRAG">
        <ul className="rail__list">
          {items.map((p, i) => (
            <li
              key={p.id}
              className={`rail__item${i < phoneOnly ? " rail__item--phone" : ""}`}
              data-rail-item=""
              data-index={p.index}
            >
              <ProductCard product={p} sizes={SIZES} />
            </li>
          ))}
        </ul>
      </div>
      <div className="rail__bar">
        <p className="rail__count mono">
          <span className="sr-only">Showing piece </span>
          {pad2(current)} <span aria-hidden="true">/</span>
          <span className="sr-only"> of</span> {pad2(total)}
        </p>
        <div className="rail__btns">
          <button type="button" className="rail__btn focus-ring" onClick={() => go(-1)} disabled={edges.start} aria-label="Previous pieces">
            <span aria-hidden="true">←</span>
          </button>
          <button type="button" className="rail__btn focus-ring" onClick={() => go(1)} disabled={edges.end} aria-label="Next pieces">
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
