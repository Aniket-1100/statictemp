"use client";
import Link from "next/link";
import { useRef } from "react";
import { COLLECTIONS, collectionProducts } from "@/data/collections";
import { useSectionMotion } from "@/lib/motion/lazy";
import { Picture } from "@/components/ui/Picture";

const SIZES = "(min-width: 768px) 60vw, 100vw";
// Motion arrives as its own chunk when the section is a screen away
const loadMotion = () => import("./motion/collections");

/**
 * 03 / COLLECTIONS: two full-bleed panels. Desktop hover / focus grows one
 * panel to 60% (grid tracks, inside the section only), turns its photo from
 * black and white to colour and dims the other. Phones stack them in colour.
 */
export function Collections() {
  const ref = useRef<HTMLElement>(null);

  useSectionMotion(ref, loadMotion);

  return (
    <section ref={ref} id="collections" className="cols" aria-labelledby="cols-title">
      <h2 id="cols-title" className="sr-only">
        Collections
      </h2>
      <ul className="cols__grid">
        {COLLECTIONS.map((c) => {
          const count = collectionProducts(c.id).length;
          return (
            <li key={c.id} className="cols__panel">
              <Link href={`/collections/${c.slug}/`} prefetch={false} className="cols__link" data-cursor="SHOP">
                <div className="cols__media" aria-hidden="true">
                  <div className="cols__scale" data-col-scale="">
                    <Picture image={c.image} sizes={SIZES} imgClassName="cols__img" alt="" />
                  </div>
                </div>
                <span className="cols__code mono">{c.code}</span>
                <div className="cols__text" data-col-text="">
                  <h3 className="cols__name" data-col-name="">
                    {c.lines[0]}
                    <br />
                    {c.lines[1]}
                  </h3>
                  <p className="cols__copy">{c.copy}</p>
                  <p className="cols__meta mono">
                    <span className="cols__count">
                      {count} {count === 1 ? "PIECE" : "PIECES"}
                    </span>
                    <span className="arrow-link cols__cta">
                      <span className="arrow-link__text">SHOP THE COLLECTION</span>
                      <span className="arrow-link__arrow" aria-hidden="true">
                        →
                      </span>
                    </span>
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
