/**
 * ⚠ MOCK DATA: replace with the commerce backend.
 * Drop 01 "Signal Lost": twelve pieces. Prices, names, materials and size
 * availability are placeholders, not real inventory.
 *
 * Images: N°01–N°04 use the brand's own look cut-outs (product-look-*).
 * Every image named TEMP-* is a TEMPORARY Unsplash photo (credits in
 * docs/ASSETS.md, sources in scripts/temp-photos.mjs) and must be replaced
 * with the brand's own product shoot before launch.
 */
import type { ImageSource, Product, Size, SizeOption } from "@/lib/types";
import { IMAGES } from "./images.generated";

type ImageKey = keyof typeof IMAGES;

export function img(key: ImageKey, alt: string): ImageSource {
  const m = IMAGES[key];
  return { base: m.base, widths: [...m.widths], aspect: m.aspect, avif: m.avif, alt };
}

const ALL: Size[] = ["XS", "S", "M", "L", "XL"];
/** Sizes XS–XL; the ones listed are unavailable. */
function sizes(...out: Size[]): SizeOption[] {
  return ALL.map((size) => ({ size, available: !out.includes(size) }));
}
const ONE_SIZE: SizeOption[] = [{ size: "OS", available: true }];
const inr = (amount: number) => ({ amount, currency: "INR" as const });

export const PRODUCTS: Product[] = [
  {
    id: "sl-01-noise-tee",
    slug: "noise-oversized-tee",
    index: 1,
    name: "Noise Oversized Tee",
    material: "280 GSM cotton jersey, garment-washed",
    price: inr(2499),
    sizes: sizes("L"),
    colours: [
      {
        name: "Washed Olive",
        hex: "#6E6656",
        images: {
          primary: img("product-look-01-noise", "Model in the Noise Oversized Tee in washed olive, worn long, on a plain studio background"),
          alternate: img("TEMP-tees-folded", "Folded cotton tees, collars and neck labels stacked"),
        },
      },
      {
        name: "Black",
        hex: "#151515",
        images: {
          primary: img("TEMP-tee-black-studio", "Model in a black oversized tee against a pale studio wall"),
          alternate: img("TEMP-tee-black-crop", "Close crop of a black cotton tee on a model"),
        },
      },
    ],
    collections: ["oversized-essentials"],
    isNew: true,
  },
  {
    id: "sl-02-pixel-chalk-jacket",
    slug: "pixel-chalk-jacket",
    index: 2,
    name: "Pixel Chalk Jacket",
    material: "Cotton twill, hooded, printed sleeve arrow",
    price: inr(4299),
    sizes: sizes("XS"),
    colours: [
      {
        name: "Chalk",
        hex: "#ECEAE3",
        images: {
          primary: img("product-look-02-pixel", "Model in the Pixel Chalk Jacket, a chalk-white hooded jacket with a yellow-and-black arrow down the sleeve, worn with black trousers, arm raised, studio"),
          alternate: img("product-look-02-pixel-detail", "Close-up of the Pixel Chalk Jacket: the yellow-and-black arrow printed down the sleeve, the chest and the zip, on a plain studio background"),
        },
      },
    ],
    collections: ["oversized-essentials"],
    isNew: true,
  },
  {
    id: "sl-03-static-set",
    slug: "static-henley-wide-denim",
    index: 3,
    name: "Static Henley + Wide Denim",
    material: "Rib jersey henley, 14 oz black denim",
    price: inr(5999),
    sizes: sizes("M", "XL"),
    colours: [
      {
        name: "Black",
        hex: "#141414",
        images: {
          primary: img("product-look-03-static", "Model in the black Static henley and wide black denim with canvas sneakers, studio"),
          alternate: img("TEMP-set-black-back", "Back view of the black tee and wide trousers, model crouching in a white studio"),
        },
      },
    ],
    collections: ["washed-denim"],
    isNew: true,
  },
  {
    id: "sl-04-signal-cargo",
    slug: "signal-cargo",
    index: 4,
    name: "Signal Cargo",
    material: "Cotton ripstop, six pockets",
    price: inr(3799),
    sizes: sizes("XL"),
    colours: [
      {
        name: "Olive",
        hex: "#5B5A45",
        images: {
          primary: img("product-look-04-signal", "Model in olive Signal Cargo trousers and a white tee, hand in pocket, studio"),
          alternate: img("TEMP-cargo-pocket", "Close-up of a dark cargo trouser leg and side pocket"),
        },
      },
    ],
    collections: ["oversized-essentials"],
    isNew: true,
  },
  {
    id: "sl-05-washed-denim-jacket",
    slug: "washed-denim-jacket",
    index: 5,
    name: "Washed Denim Jacket",
    material: "13 oz cotton denim, stone-washed",
    price: inr(5499),
    sizes: sizes("XS", "XL"),
    colours: [
      {
        name: "Mid Wash",
        hex: "#55779A",
        images: {
          primary: img("TEMP-denim-jacket-mid", "Model leaning forward in a mid-wash denim jacket, studio light"),
          alternate: img("TEMP-denim-button", "Close-up of a metal shank button and faded denim"),
        },
      },
      {
        name: "Black Wash",
        hex: "#2E3036",
        images: {
          primary: img("TEMP-denim-jacket-black", "Model in a black denim jacket with a shearling collar against ribbed metal"),
          alternate: img("TEMP-denim-seam-dark", "Close-up of a top-stitched seam on dark denim"),
        },
      },
    ],
    collections: ["washed-denim"],
    isNew: true,
    featured: true,
  },
  {
    id: "sl-06-wide-leg-jeans",
    slug: "wide-leg-jeans",
    index: 6,
    name: "Wide-Leg Jeans",
    material: "14 oz cotton denim, relaxed wide leg",
    price: inr(3999),
    sizes: sizes("S"),
    colours: [
      {
        name: "Light Wash",
        hex: "#9DB3C8",
        images: {
          primary: img("TEMP-jeans-light-studio", "Model in light-wash wide-leg jeans and a white tee, studio"),
          alternate: img("TEMP-denim-knee-wash", "Close-up of washed denim creasing at the knee"),
        },
      },
      {
        name: "Indigo",
        hex: "#2F3E5C",
        images: {
          primary: img("TEMP-jeans-indigo-stool", "Model on a stool in loose indigo jeans and a white hoodie, studio"),
          alternate: img("TEMP-denim-indigo-weave", "Close-up of raw indigo denim weave"),
        },
      },
    ],
    collections: ["washed-denim"],
    isNew: true,
  },
  {
    id: "sl-07-utility-vest",
    slug: "utility-vest",
    index: 7,
    name: "Utility Vest",
    material: "Cotton canvas, eight pockets",
    price: inr(3299),
    // SOLD OUT: every size unavailable
    sizes: sizes("XS", "S", "M", "L", "XL"),
    colours: [
      {
        name: "Sand",
        hex: "#C9B68E",
        images: {
          primary: img("TEMP-vest-sand", "Seated model in a sand utility vest with many pockets"),
          alternate: img("TEMP-twill-collar", "Close-up of cotton twill, collar and button"),
        },
      },
    ],
    collections: ["oversized-essentials"],
    isNew: true,
  },
  {
    id: "sl-08-patchwork-overshirt",
    slug: "patchwork-overshirt",
    index: 8,
    name: "Patchwork Overshirt",
    material: "Pieced cotton denim, two washes",
    price: inr(4599),
    sizes: sizes("XS", "L"),
    colours: [
      {
        name: "Indigo Mix",
        hex: "#3B5578",
        images: {
          primary: img("TEMP-overshirt-indigo", "Model in a patchwork indigo overshirt and jeans on a street"),
          alternate: img("TEMP-denim-waistband", "Close-up of a denim waistband and leather patch"),
        },
      },
    ],
    collections: ["washed-denim"],
    isNew: true,
  },
  {
    id: "sl-09-shell-jacket",
    slug: "shell-jacket",
    index: 9,
    name: "Long Shell Jacket",
    material: "Recycled nylon, water-repellent",
    price: inr(6499),
    sizes: sizes("XS"),
    colours: [
      {
        name: "Black",
        hex: "#18181A",
        images: {
          primary: img("TEMP-shell-black-front", "Model in a long black shell jacket and sunglasses outdoors"),
          alternate: img("TEMP-shell-black-side", "Model leaning on a post in a black shell jacket"),
        },
      },
    ],
    collections: ["oversized-essentials"],
    isNew: true,
  },
  {
    id: "sl-10-long-sleeve-tee",
    slug: "long-sleeve-tee",
    index: 10,
    name: "Boxy Long-Sleeve Tee",
    material: "240 GSM cotton jersey",
    price: inr(2799),
    sizes: sizes("XL"),
    colours: [
      {
        name: "Black",
        hex: "#1A1716",
        images: {
          primary: img("TEMP-longsleeve-black", "Model in a black long-sleeve tee against a white wall"),
          alternate: img("TEMP-longsleeve-black-detail", "Close-up of the shoulder seam and rib neckline of a black long-sleeve tee"),
        },
      },
      {
        name: "Bone",
        hex: "#EDEAE2",
        images: {
          primary: img("TEMP-longsleeve-bone", "Model in a bone long-sleeve tee and white jeans, studio"),
          alternate: img("TEMP-longsleeve-bone-detail", "Close-up of a bone long-sleeve tee sleeve and hem"),
        },
      },
    ],
    collections: ["oversized-essentials"],
    isNew: true,
  },
  {
    id: "sl-11-ribbed-beanie",
    slug: "ribbed-beanie",
    index: 11,
    name: "Ribbed Beanie",
    material: "Merino-blend rib knit",
    price: inr(1299),
    sizes: ONE_SIZE,
    colours: [
      {
        name: "Black",
        hex: "#161616",
        images: {
          primary: img("TEMP-beanie-black", "Model in a black ribbed beanie and sunglasses, black and white"),
          alternate: img("TEMP-knit-grey", "Close-up of soft grey knit"),
        },
      },
    ],
    collections: ["oversized-essentials"],
    isNew: true,
  },
  {
    id: "sl-12-crossbody-bag",
    slug: "crossbody-bag",
    index: 12,
    name: "Crossbody Bag",
    material: "Full-grain leather, adjustable strap",
    price: inr(3499),
    sizes: ONE_SIZE,
    colours: [
      {
        name: "Black",
        hex: "#121212",
        images: {
          primary: img("TEMP-bag-worn", "Black leather crossbody bag worn over a cream sweatshirt"),
          alternate: img("TEMP-bag-flat", "Black leather crossbody bag with zip and strap on white"),
        },
      },
    ],
    collections: [],
    isNew: true,
  },
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export const NEW_IN: Product[] = PRODUCTS.filter((p) => p.isNew).sort((a, b) => a.index - b.index);

export function isSoldOut(p: Product): boolean {
  return p.sizes.every((s) => !s.available);
}
