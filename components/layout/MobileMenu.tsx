"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Heart, Search, ShoppingBag, User, X } from "lucide-react";
import { BRAND, NAV_LINKS } from "@/lib/config";
import { pad2 } from "@/lib/format";
import { useReducedMotion } from "@/lib/motion/hooks";
import { useBagCount } from "@/lib/store/bag";
import { LogoMark } from "./LogoMark";

const EASE_INOUT = [0.76, 0, 0.24, 1] as const;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * Full-screen phone/tablet menu, designed on its own: the current look's
 * colour field, huge stacked links with mono indices, tools row at the
 * bottom. Dialog semantics, focus trap, Escape, scroll lock.
 */
export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const count = useBagCount();

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const panel = panelRef.current;
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    const focusFrame = requestAnimationFrame(() => focusables()[0]?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const els = focusables();
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    // Close if resized to desktop while open
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => mq.matches && onClose();
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      cancelAnimationFrame(focusFrame);
      root.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open, onClose]);

  const t = (d: number) => (reduced ? { duration: 0 } : { duration: d, ease: EASE_OUT });

  return (
    <AnimatePresence>
      {open && (
        <m.div
          key="mobile-menu"
          ref={panelRef}
          className="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={reduced ? false : { clipPath: "inset(0% 0% 100% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { clipPath: "inset(0% 0% 100% 0%)" }}
          transition={reduced ? { duration: 0 } : { duration: 0.5, ease: EASE_INOUT }}
        >
          <div className="mobile-menu__grain" aria-hidden="true" />
          <div className="mobile-menu__top">
            <Link href="/" className="site-header__logo focus-ring" onClick={onClose} aria-label={`${BRAND.name}, home`}>
              <LogoMark className="logo-mark" />
            </Link>
            <button type="button" className="icon-btn icon-btn--lg focus-ring" onClick={onClose} aria-label="Close menu">
              <X aria-hidden size={28} strokeWidth={1.4} />
            </button>
          </div>

          <nav aria-label="Main" className="mobile-menu__nav">
            <ol>
              {NAV_LINKS.map((l, i) => (
                <li key={l.href} className="mobile-menu__item">
                  <m.span
                    className="mobile-menu__mask"
                    initial={reduced ? false : { y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ ...t(0.55), delay: reduced ? 0 : 0.18 + i * 0.05 }}
                  >
                    <Link href={l.href} prefetch={false} className="mobile-menu__link focus-ring" onClick={onClose}>
                      <span className="mobile-menu__index">{pad2(i + 1)}</span>
                      <span>{l.label}</span>
                    </Link>
                  </m.span>
                </li>
              ))}
            </ol>
          </nav>

          <m.ul
            className="mobile-menu__tools"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...t(0.4), delay: reduced ? 0 : 0.45 }}
          >
            <li>
              <Link href="/search/" prefetch={false} className="tool-link focus-ring" onClick={onClose}>
                <Search aria-hidden size={20} strokeWidth={1.6} /> Search
              </Link>
            </li>
            <li>
              <Link href="/account/" prefetch={false} className="tool-link focus-ring" onClick={onClose}>
                <User aria-hidden size={20} strokeWidth={1.6} /> Account
              </Link>
            </li>
            <li>
              <Link href="/wishlist/" prefetch={false} className="tool-link focus-ring" onClick={onClose}>
                <Heart aria-hidden size={20} strokeWidth={1.6} /> Wishlist
              </Link>
            </li>
            <li>
              <Link href="/bag/" prefetch={false} className="tool-link focus-ring" onClick={onClose}>
                <ShoppingBag aria-hidden size={20} strokeWidth={1.6} /> Bag <span className="mono">({count})</span>
              </Link>
            </li>
          </m.ul>
        </m.div>
      )}
    </AnimatePresence>
  );
}
