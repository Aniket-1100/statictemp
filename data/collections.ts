/**
 * ⚠ MOCK DATA: collections for Drop 01. Product counts are derived from
 * data/products.ts, never typed in. Hero images are TEMP Unsplash photos
 * (credits in docs/ASSETS.md).
 */
import type { Collection, Product } from "@/lib/types";
import { PRODUCTS, img } from "./products";

export const COLLECTIONS: Collection[] = [
  {
    id: "oversized-essentials",
    slug: "oversized-essentials",
    code: "C—01",
    lines: ["OVERSIZED", "ESSENTIALS"],
    copy: "Tees, fleece and outer layers cut a size up, in heavy cotton that keeps its shape through every wash.",
    image: img("TEMP-collection-oversized", "Model in an oversized white hoodie and loose jeans, seated on a studio stool"),
  },
  {
    id: "washed-denim",
    slug: "washed-denim",
    code: "C—02",
    lines: ["WASHED", "DENIM"],
    copy: "Jackets, jeans and overshirts in 13 to 14 oz denim, stone-washed in small batches so no two fade the same.",
    image: img("TEMP-collection-denim", "Model reclining in a washed denim jacket and wide jeans, grey studio"),
  },
];

export function collectionProducts(id: string): Product[] {
  return PRODUCTS.filter((p) => p.collections.includes(id)).sort((a, b) => a.index - b.index);
}

export function getCollectionBySlug(slug: string): Collection | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}
