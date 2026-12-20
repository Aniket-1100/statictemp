"use client";
import { useRef } from "react";
import { img } from "@/data/products";
import { useSectionMotion } from "@/lib/motion/lazy";
import { Picture } from "@/components/ui/Picture";
import { ArrowLink } from "@/components/ui/ArrowLink";

// ⚠ TEMP photo (Unsplash, credited in docs/ASSETS.md): replace with the brand's own studio shot
const PHOTO = img(
  "TEMP-story-studio-rail",
  "A ribbed sand jumper, a cream henley and a brown suede zip jacket on wooden hangers on a white frame rail, low afternoon sun throwing window shadows",
);

const PRINCIPLES = [
  {
    title: "Weight and drape",
    copy: "A long cotton tee falls straight past the hip. Wide denim carries that line to the floor.",
  },
  {
    title: "Washed until the seams speak",
    copy: "Look for the lighter edges around the pockets and cuffs, where the wash picks out each seam.",
  },
  {
    title: "A break in the silhouette",
    copy: "A sharp sleeve on Pixel. A low cargo pocket on Signal. One detail changes the whole outline.",
  },
] as const;

const loadMotion = () => import("./motion/story");

/**
 * 03 / HOW IT'S MADE: washed-black split. Desktop: the photo bleeds from the
 * window's left edge to the middle of the grid and scrolls past while the
 * text holds still (sticky). The principles light up one by one as you read.
 * Phones and tablets: photo first, then the text (not sticky).
 */
export function BrandStory() {
  const ref = useRef<HTMLElement>(null);
  useSectionMotion(ref, loadMotion);

  return (
    <section ref={ref} id="story" className="story" aria-labelledby="story-title">
      <div className="story__wash" data-story-wash="" aria-hidden="true" />
      <div className="story__grid" data-story-grid="">
        <div className="story__photo" data-story-photo="">
          <div className="story__clip" data-story-clip="">
            <div className="story__parallax" data-story-parallax="">
              <Picture image={PHOTO} sizes="(min-width: 1024px) 52vw, 100vw" imgClassName="story__img" />
            </div>
          </div>
        </div>

        <div className="story__text">
          <div className="story__sticky">
            <p className="story__eyebrow mono">03 / HOW IT&rsquo;S MADE</p>
            <h2 id="story-title" className="story__title">
              MADE
              <br />
              TO BE
              <br />
              WORN OUT.
            </h2>
            <ol className="story__list">
              {PRINCIPLES.map((p, i) => (
                <li key={p.title} className="story__p" data-principle="">
                  <p className="story__no mono">
                    <span aria-hidden="true">
                      P—0
                      <span className="story__digit">
                        <span className="story__digits">
                          <span>0</span>
                          <span>{i + 1}</span>
                        </span>
                      </span>
                    </span>
                    <span className="sr-only">P—0{i + 1}</span>
                  </p>
                  <h3 className="story__p-title">{p.title}</h3>
                  <p className="story__p-copy">{p.copy}</p>
                </li>
              ))}
            </ol>
            <ArrowLink href="/about/" className="story__link">
              READ OUR STORY
            </ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}
