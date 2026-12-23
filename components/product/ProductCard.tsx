"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, Plus } from "lucide-react";
import type { Product, Size } from "@/lib/types";
import { formatMoney, pad2 } from "@/lib/format";
import { bag } from "@/lib/store/bag";
import { wishlist, useWishlisted } from "@/lib/store/wishlist";
import { announce, ensureAnnouncer } from "@/lib/announce";
import { isSoldOut } from "@/data/products";
import { Picture } from "@/components/ui/Picture";
import { Swatches } from "./Swatches";
import { SizeSheet } from "./SizeSheet";

type Props = {
  product: Product;
  /** <img sizes> for the card's width in its layout */
  sizes: string;
  className?: string;
};

export const ADDED_MS = 1200;

/** "N°05" */
export const productNo = (p: Product) => `N°${pad2(p.index)}`;

/**
 * Reusable product card: 4:5 image, N°, name, price, swatches.
 * Fine pointer: hover crossfades to the alternate image, zooms 1.04 and
 *   slides up a quick-add row of sizes (also reachable by keyboard).
 * Touch: a "+" button opens a size sheet; the wishlist heart is always shown.
 * No borders, rounded containers or shadows (BRIEF §6.4).
 */
export function ProductCard({ product, sizes, className }: Props) {
  const soldOut = isSoldOut(product);
  const [colour, setColour] = useState(0);
  // Colours whose images are mounted (first colour + any previewed)
  const [seen, setSeen] = useState<number[]>([0]);
  // Alternates mount on the first hover / focus, so they don't load up front
  const [altOn, setAltOn] = useState(false);
  const [chosen, setChosen] = useState<Size | null>(null);
  const [added, setAdded] = useState(false);
  const [sheet, setSheet] = useState(false);
  const plusRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);
  const href = "/product/" + product.slug + "/" + (colour ? "?colour=" + colour : "");

  useEffect(() => {
    ensureAnnouncer();
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const preview = useCallback((i: number) => {
    setSeen((s) => (s.includes(i) ? s : [...s, i]));
  }, []);

  const pick = (i: number) => {
    preview(i);
    setColour(i);
  };

  const addSize = (size: Size) => {
    bag.add(product.id, size, 1, colour);
    announce(`Added ${product.name}, size ${size}, to bag`);
    setChosen(size);
    timers.current.splice(0).forEach(clearTimeout);
    setAdded(false);
    timers.current.push(
      window.setTimeout(() => setAdded(true), 220),
      window.setTimeout(() => {
        setAdded(false);
        setChosen(null);
      }, 220 + ADDED_MS),
    );
  };

  const warm = () => setAltOn(true);

  return (
    <article
      className={`pcard ${className ?? ""}`}
      data-card=""
      data-sold-out={soldOut || undefined}
      onPointerEnter={warm}
      onFocusCapture={warm}
    >
      <div className="pcard__media" data-card-media="">
        <Link href={href} prefetch={false} className="pcard__img-link" tabIndex={-1} aria-hidden="true" data-cursor="VIEW">
          {product.colours.map((c, i) =>
            seen.includes(i) ? (
              <div key={c.name} className="pcard__layer" data-active={i === colour || undefined}>
                <div className="pcard__zoom">
                  <Picture image={c.images.primary} sizes={sizes} imgClassName="pcard__img" alt="" />
                  {altOn && c.images.alternate && (
                    <Picture image={c.images.alternate} sizes={sizes} className="pcard__alt" imgClassName="pcard__img" alt="" />
                  )}
                </div>
              </div>
            ) : null,
          )}
        </Link>

        {soldOut && <span className="pcard__flag mono">SOLD OUT</span>}

        <WishButton productId={product.id} name={product.name} />

        {/* Quick add (fine pointer) */}
        <div className="pcard__quick" data-added={added || undefined}>
          {soldOut ? (
            <p className="pcard__quick-note mono">SOLD OUT</p>
          ) : added ? (
            <p className="pcard__quick-note mono" aria-hidden="true">
              ADDED
            </p>
          ) : (
            <div className="pcard__sizes" role="group" aria-label={`Quick add ${product.name}, choose a size`}>
              {product.sizes.map((s) => (
                <button
                  key={s.size}
                  type="button"
                  className="qsize mono focus-ring"
                  disabled={!s.available}
                  aria-pressed={chosen === s.size}
                  aria-label={s.available ? `Add size ${s.size} to bag` : `Size ${s.size}, sold out`}
                  onClick={() => addSize(s.size)}
                >
                  {s.size}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Touch: open the size sheet */}
        {!soldOut && (
          <button
            ref={plusRef}
            type="button"
            className="pcard__plus focus-ring"
            aria-haspopup="dialog"
            aria-label={`Choose a size for ${product.name}`}
            onClick={() => setSheet(true)}
          >
            <Plus aria-hidden size={20} strokeWidth={1.6} />
          </button>
        )}
      </div>

      <div className="pcard__meta">
        <span className="pcard__no mono">
          <span data-card-no="">{productNo(product)}</span>
        </span>
        <h3 className="pcard__name">
          <Link href={href} prefetch={false} className="focus-ring">
            {product.name}
          </Link>
        </h3>
        <p className="pcard__price mono">
          <span className="sr-only">Price </span>
          {formatMoney(product.price)}
        </p>
        <Swatches
          colours={product.colours}
          value={colour}
          onChange={pick}
          onPreview={preview}
          productName={product.name}
        />
      </div>

      {sheet && (
        <SizeSheet
          product={product}
          onAdd={(size) => {
            bag.add(product.id, size, 1, colour);
            announce(`Added ${product.name}, size ${size}, to bag`);
          }}
          onClose={() => setSheet(false)}
        />
      )}
    </article>
  );
}

export function WishButton({ productId, name }: { productId: string; name: string }) {
  const on = useWishlisted(productId);
  const [tick, setTick] = useState(0);
  return (
    <button
      type="button"
      className="pcard__wish focus-ring"
      aria-pressed={on}
      aria-label={`Save ${name} to wishlist`}
      onClick={() => {
        const now = wishlist.toggle(productId);
        setTick((t) => t + 1);
        announce(now ? `Saved ${name} to wishlist` : `Removed ${name} from wishlist`);
      }}
    >
      <Heart key={tick} aria-hidden size={18} strokeWidth={1.6} className={tick ? "is-ticking" : undefined} />
    </button>
  );
}
