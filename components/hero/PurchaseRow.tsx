"use client";
import { useEffect, useRef, useState } from "react";
import type { Product, Size } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { bag } from "@/lib/store/bag";
import { gsap } from "@/lib/motion/gsap";
import { useIsoLayoutEffect, useReducedMotion } from "@/lib/motion/hooks";
import { SwapLabel } from "@/components/ui/SwapLabel";

type Props = {
  product: Product;
  lookName: string;
};

type Status = { kind: "idle" } | { kind: "need-size" } | { kind: "added"; size: Size };

/**
 * Price · size toggles · SHOP THE LOOK. Without a size the button explains
 * itself ("Pick a size", aria-live); with one it adds to the (mock) bag.
 */
export function PurchaseRow({ product, lookName }: Props) {
  const [size, setSize] = useState<Size | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const priceRef = useRef<HTMLSpanElement>(null);
  const prevPrice = useRef(product.price.amount);
  const reduced = useReducedMotion();

  // New look → reset selection
  const [shownProduct, setShownProduct] = useState(product.id);
  if (shownProduct !== product.id) {
    setShownProduct(product.id);
    setSize(null);
    setStatus({ kind: "idle" });
  }

  // Price counts from the old value to the new one (300ms)
  useIsoLayoutEffect(() => {
    const el = priceRef.current;
    const from = prevPrice.current;
    const to = product.price.amount;
    prevPrice.current = to;
    if (!el || from === to || reduced) return;
    const o = { v: from };
    el.textContent = formatMoney(from);
    const tw = gsap.to(o, {
      v: to,
      duration: 0.3,
      ease: "static.out",
      onUpdate: () => {
        el.textContent = formatMoney(o.v);
      },
      onComplete: () => {
        el.textContent = formatMoney(to);
      },
    });
    return () => {
      tw.kill();
    };
  }, [product.price.amount, reduced]);

  // Clear the "added" note after a moment
  useEffect(() => {
    if (status.kind !== "added") return;
    const t = setTimeout(() => setStatus({ kind: "idle" }), 2600);
    return () => clearTimeout(t);
  }, [status]);

  const onShop = () => {
    if (!size) {
      setStatus({ kind: "need-size" });
      return;
    }
    bag.add(product.id, size, 1);
    setStatus({ kind: "added", size });
  };

  const message =
    status.kind === "need-size"
      ? "Pick a size"
      : status.kind === "added"
        ? `Added: ${product.name}, ${status.size}`
        : "";

  return (
    <div className="purchase" data-shop-item data-status={status.kind}>
      <div className="purchase__top">
        <p className="purchase__price mono">
          <span className="sr-only">{lookName} look, {product.name}, price </span>
          <span ref={priceRef}>{formatMoney(product.price)}</span>
        </p>
        <fieldset className="sizes">
          <legend className="sr-only">Size</legend>
          {product.sizes.map((s) => (
            <button
              key={s.size}
              type="button"
              className="size focus-ring"
              aria-pressed={size === s.size}
              disabled={!s.available}
              aria-label={s.available ? `Size ${s.size}` : `Size ${s.size}, sold out`}
              onClick={() => {
                setSize(s.size);
                if (status.kind === "need-size") setStatus({ kind: "idle" });
              }}
            >
              {s.size}
            </button>
          ))}
        </fieldset>
      </div>
      <button type="button" className="shop-btn swap-host focus-ring" onClick={onShop}>
        <SwapLabel alt="Add to bag">Shop the look</SwapLabel>
        <svg className="shop-btn__arrow" viewBox="0 0 20 12" aria-hidden="true" focusable="false">
          <path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      <p className="purchase__msg mono" role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
