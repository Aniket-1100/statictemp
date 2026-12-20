"use client";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { BRAND } from "@/lib/config";
import { useSectionMotion } from "@/lib/motion/lazy";
import { SwapLabel } from "@/components/ui/SwapLabel";
import { LogoMark } from "./LogoMark";

const loadMotion = () => import("./motion-footer");
const BUILD_YEAR = 2026; // fallback in the static HTML; replaced on load

const COLUMNS = [
  {
    title: "SHOP",
    links: [
      { label: "New in", href: "/new-in/" },
      { label: "All products", href: "/shop/" },
      { label: "Oversized essentials", href: "/collections/oversized-essentials/" },
      { label: "Washed denim", href: "/collections/washed-denim/" },
      { label: "Accessories", href: "/shop/accessories/" },
    ],
  },
  {
    title: "HELP",
    links: [
      { label: "Shipping & returns", href: "/help/shipping-returns/" },
      { label: "Size guide", href: "/help/size-guide/" },
      { label: "Contact", href: "/contact/" },
      { label: "FAQ", href: "/help/faq/" },
    ],
  },
  {
    title: "STATIC",
    links: [
      { label: "About", href: "/about/" },
      { label: "Lookbook", href: "/lookbook/" },
      { label: "Stockists", href: "/stockists/" },
    ],
  },
  {
    title: "LEGAL",
    links: [
      { label: "Privacy policy", href: "/legal/privacy/" },
      { label: "Terms & conditions", href: "/legal/terms/" },
    ],
  },
] as const;

const tools = ["Search", "Wishlist", "Bag"] as const;

/**
 * FOOTER: ink. Mark + line + tools on the left, four link columns on the
 * right (accordions on phones, one open at a time), the bottom bar, then the
 * STATIC wordmark across the full width, cropped by the page's last edge.
 */
export function Footer() {
  const ref = useRef<HTMLElement>(null);
  useSectionMotion(ref, loadMotion);

  return (
    <footer ref={ref} className="foot">
      <div className="foot__top">
        <div className="foot__brand">
          <Link href="/" prefetch={false} className="foot__logo focus-ring" aria-label={`${BRAND.name}, home`}>
            <LogoMark className="foot__mark" />
          </Link>
          <p className="foot__line">Independent streetwear. Drop 01 out now.</p>
        </div>

        <nav className="foot__nav" aria-label="Footer">
          <div className="foot__cols">
            {COLUMNS.map((col) => (
              <div key={col.title} className="foot__col">
                <h2 className="foot__head mono">{col.title}</h2>
                <LinkList links={col.links} />
              </div>
            ))}
          </div>
          <Accordions />
        </nav>

        <ul className="foot__social" aria-label="Shopping tools">
          {tools.map((s) => (
            <li key={s}>
              <Link href={`/${s.toLowerCase()}/`} className="foot__social-link mono swap-host focus-ring">
                <SwapLabel>{s}</SwapLabel>
                <span aria-hidden="true"> ↗</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="foot__bar">
        <p className="foot__copy">
          © <Year /> {BRAND.name}. All rights reserved.
        </p>
        <p className="foot__ship mono">Prices in INR</p>
        <BackToTop />
      </div>

      <div className="foot__word" data-foot-word="" aria-hidden="true">
        {BRAND.name.split("").map((ch, i) => (
          <span key={i} className="foot__letter" data-foot-letter="">
            {ch}
          </span>
        ))}
      </div>
    </footer>
  );
}

function LinkList({ links }: { links: readonly { label: string; href: string }[] }) {
  return (
    <ul className="foot__links">
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} prefetch={false} className="foot__link swap-host focus-ring">
            <SwapLabel>{l.label}</SwapLabel>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Phones: one <details> per column; name="" keeps one open at a time */
function Accordions() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="foot__acc">
      {COLUMNS.map((col) => (
        <details
          key={col.title}
          name="foot-nav"
          className="foot__det"
          open={open === col.title}
          onToggle={(e) => {
            const isOpen = (e.currentTarget as HTMLDetailsElement).open;
            // Fallback for browsers without exclusive <details name>
            setOpen((cur) => (isOpen ? col.title : cur === col.title ? null : cur));
          }}
        >
          <summary className="foot__sum mono focus-ring">
            {col.title}
            <span className="foot__plus" aria-hidden="true" />
          </summary>
          <LinkList links={col.links} />
        </details>
      ))}
    </div>
  );
}

const noop = () => () => {};
/** The visitor's current year (the static HTML carries the build year) */
function Year() {
  const year = useSyncExternalStore(
    noop,
    () => new Date().getFullYear(),
    () => BUILD_YEAR,
  );
  return <>{year}</>;
}

function BackToTop() {
  function onClick() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    // Keyboard users continue from the top of the page
    const target = document.querySelector<HTMLElement>(".skip-link") ?? document.querySelector<HTMLElement>("header a");
    target?.focus({ preventScroll: true });
  }
  return (
    <button type="button" className="foot__top-btn mono focus-ring" onClick={onClick}>
      TOP <span className="foot__top-arrow" aria-hidden="true">↑</span>
      <span className="sr-only">: back to the top of the page</span>
    </button>
  );
}
