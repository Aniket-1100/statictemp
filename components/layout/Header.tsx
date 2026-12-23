"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, Search, ShoppingBag, User } from "lucide-react";
import { BRAND, NAV_LINKS } from "@/lib/config";
import { LogoMark } from "./LogoMark";
import { MenuToggle } from "./MenuToggle";
import { MobileMenu } from "./MobileMenu";
import { BagCount } from "./BagCount";
import { WishlistCount } from "./WishlistCount";
import { SwapLabel } from "@/components/ui/SwapLabel";

type Props = {
  /** "hero": sits inside the poster frame, turns solid after the hero. */
  variant?: "hero" | "solid";
  /** id of the element whose bottom edge switches the header to solid */
  heroId?: string;
};

export function Header({ variant = "hero", heroId = "hero" }: Props) {
  const [open, setOpen] = useState(false); // desktop inline menu
  const [mobileOpen, setMobileOpen] = useState(false);
  const [solid, setSolid] = useState(variant === "solid");
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
    toggleRef.current?.focus();
  }, []);

  // Measure the inline nav so the icon group can make room with a transform.
  useEffect(() => {
    const nav = navRef.current;
    const right = rightRef.current;
    if (!nav || !right) return;
    const ro = new ResizeObserver(() => {
      right.style.setProperty("--nav-w", `${nav.scrollWidth}px`);
    });
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);

  // Solid paper bar once the hero has scrolled past.
  useEffect(() => {
    if (variant === "solid") return;
    const hero = document.getElementById(heroId);
    if (!hero) return;
    const io = new IntersectionObserver(
      // Solid only once the sentinel has gone ABOVE the viewport (scrolled
      // past) — not while it is still below the fold on tall phone heroes.
      ([e]) => setSolid(!e.isIntersecting && e.boundingClientRect.top < (e.rootBounds?.top ?? 0) + 1),
      { rootMargin: "-72px 0px 0px 0px", threshold: 0 },
    );
    // Observe a 1px sentinel at the hero's bottom edge
    const sentinel = document.createElement("div");
    sentinel.setAttribute("aria-hidden", "true");
    sentinel.style.cssText = "position:absolute;left:0;bottom:0;width:1px;height:1px;pointer-events:none";
    hero.appendChild(sentinel);
    io.observe(sentinel);
    return () => {
      io.disconnect();
      sentinel.remove();
    };
  }, [variant, heroId]);

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  // Desktop menu: Escape + click outside close it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onDown = (e: PointerEvent) => {
      if (!rightRef.current?.contains(e.target as Node)) close(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, close]);

  const onToggle = () => {
    // < 1024px the same button opens the full-screen menu instead
    if (window.matchMedia("(max-width: 1023px)").matches) {
      setMobileOpen(true);
      return;
    }
    setOpen((o) => {
      const next = !o;
      if (next) {
        // focus the first link once it is no longer inert
        requestAnimationFrame(() => firstLinkRef.current?.focus({ preventScroll: true }));
      }
      return next;
    });
  };

  return (
    <>
      <header
        className="site-header"
        data-variant={variant}
        data-solid={solid || undefined}
        data-menu-open={open || undefined}
      >
        <div className="site-header__inner">
          <Link href="/" className="site-header__logo focus-ring" aria-label={`${BRAND.name}, home`}>
            <LogoMark className="logo-mark" />
            <span className="sr-only">{BRAND.name}</span>
          </Link>

          <div className="site-header__right" ref={rightRef} data-open={open || undefined}>
            <ul className="site-header__icons" aria-label="Shop tools">
              <li className="hide-phone">
                <Link href="/search/" prefetch={false} className="icon-btn focus-ring" aria-label="Search">
                  <Search aria-hidden size={20} strokeWidth={1.6} />
                </Link>
              </li>
              <li className="hide-below-desktop">
                <Link href="/account/" prefetch={false} className="icon-btn focus-ring" aria-label="Account">
                  <User aria-hidden size={20} strokeWidth={1.6} />
                </Link>
              </li>
              <li className="hide-below-desktop">
                <Link href="/wishlist/" prefetch={false} className="icon-btn icon-btn--bag focus-ring">
                  <Heart aria-hidden size={20} strokeWidth={1.6} />
                  <span className="sr-only">Wishlist</span>
                  <WishlistCount />
                </Link>
              </li>
              <li>
                <BagLink />
              </li>
            </ul>

            <nav
              id="main-nav"
              ref={navRef}
              className="inline-nav"
              aria-label="Main"
              inert={!open}
              aria-hidden={!open}
            >
              <ul>
                {NAV_LINKS.map((l, i) => (
                  <li key={l.href} style={{ "--i": i, "--ri": NAV_LINKS.length - 1 - i } as React.CSSProperties}>
                    <Link
                      href={l.href}
                      prefetch={false}
                      ref={i === 0 ? firstLinkRef : undefined}
                      className="inline-nav__link swap-host focus-ring"
                      onClick={() => close(false)}
                    >
                      <SwapLabel>{l.label}</SwapLabel>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <MenuToggle
              ref={toggleRef}
              open={open}
              onClick={onToggle}
              controls="main-nav"
            />
          </div>
        </div>
      </header>

      <MobileMenu open={mobileOpen} onClose={closeMobile} />
    </>
  );
}

function BagLink() {
  return (
    <Link href="/bag/" prefetch={false} className="icon-btn icon-btn--bag focus-ring">
      <ShoppingBag aria-hidden size={20} strokeWidth={1.6} />
      <BagCount />
    </Link>
  );
}
