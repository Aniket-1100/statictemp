"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { NEW_IN } from "@/data/products";
import { useSectionMotion } from "@/lib/motion/lazy";
import { Picture } from "@/components/ui/Picture";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { ProductCard, productNo } from "@/components/product/ProductCard";
import { Swatches } from "@/components/product/Swatches";
import { Rail } from "./Rail";

const GRID_SIZES = "(min-width: 1024px) 18vw, (min-width: 768px) 45vw, 78vw";
const FEATURED_SIZES = "(min-width: 1024px) 30vw, (min-width: 768px) 46vw, calc(100vw - 32px)";
// Motion arrives as its own chunk when the section is a screen away
const loadMotion = () => import("./motion/newin");

/**
 * 02 / NEW IN: featured piece, a 2×2 offset grid, and a rail of the rest.
 * Phones: featured, then every other piece in the rail.
 */
export function NewIn() {
  const ref = useRef<HTMLElement>(null);
  const featured = NEW_IN.find((p) => p.featured) ?? NEW_IN[0];
  const rest = NEW_IN.filter((p) => p !== featured);
  const grid = rest.slice(0, 4);
  const railOnly = rest.slice(4);

  useSectionMotion(ref, loadMotion);

  return (
    <section ref={ref} id="new-in" className="newin" aria-labelledby="newin-title">
      <div className="newin__wash" data-wash="" aria-hidden="true" />
      <div className="newin__inner">
        <header className="newin__head">
          <p className="newin__eyebrow mono">02 / NEW IN</p>
          <div className="newin__title-row">
            <h2 id="newin-title" className="newin__title" data-newin-title="">
              NEW IN
            </h2>
            <div className="newin__aside" data-newin-aside="">
              <p className="newin__line">Twelve pieces. One washing machine that never stopped.</p>
              <ArrowLink href="/new-in/">SHOP ALL NEW IN ({NEW_IN.length})</ArrowLink>
            </div>
          </div>
        </header>

        <div className="newin__top">
          <Featured product={featured} />
          <ul className="newin__grid" data-grid="" aria-label="New pieces">
            {grid.map((p) => (
              <li key={p.id} className="newin__cell">
                <ProductCard product={p} sizes={GRID_SIZES} />
              </li>
            ))}
          </ul>
        </div>

        <Rail items={[...grid, ...railOnly]} phoneOnly={grid.length} total={NEW_IN.length} label="More new pieces" />
      </div>
    </section>
  );
}

function Featured({ product }: { product: Product }) {
  const [colour, setColour] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]);
  const href = "/product/" + product.slug + "/" + (colour ? "?colour=" + colour : "");
  const preview = (i: number) => setSeen((s) => (s.includes(i) ? s : [...s, i]));

  return (
    <article className="feat" aria-labelledby="feat-name">
      <Link href={href} prefetch={false} className="feat__photo" data-feat-photo="" tabIndex={-1} aria-hidden="true" data-cursor="VIEW">
        <div className="feat__parallax" data-feat-parallax="">
          {product.colours.map((c, i) =>
            seen.includes(i) ? (
              <div key={c.name} className="pcard__layer" data-active={i === colour || undefined}>
                <Picture image={c.images.primary} sizes={FEATURED_SIZES} imgClassName="feat__img" alt="" />
              </div>
            ) : null,
          )}
        </div>
      </Link>
      <div className="feat__caption" data-feat-caption="">
        <p className="feat__no mono" data-feat-line="">
          {productNo(product)} <span className="feat__tag">FEATURED</span>
        </p>
        <h3 id="feat-name" className="feat__name" data-feat-line="">
          {product.name}
        </h3>
        <p className="feat__material" data-feat-line="">
          {product.material}
        </p>
        <p className="feat__price mono" data-feat-line="">
          <span className="sr-only">Price </span>
          {formatMoney(product.price)}
        </p>
        <div data-feat-line="">
          <Swatches
            colours={product.colours}
            value={colour}
            onChange={(i) => {
              preview(i);
              setColour(i);
            }}
            onPreview={preview}
            productName={product.name}
          />
          <p className="feat__colour mono" aria-live="polite">
            {product.colours[colour].name}
          </p>
        </div>
        <div data-feat-line="">
          <ArrowLink href={href} srSuffix={`: ${product.name}`}>
            SHOP THE PIECE
          </ArrowLink>
        </div>
      </div>
    </article>
  );
}
