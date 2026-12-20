/**
 * ⚠ MOCK DATA — Drop 01 "Signal Lost" (copy, prices, products).
 * Model images are the brand's HD cut-outs (masters in assets/source/, credits in
 * docs/ASSETS.md), prepared by scripts/prepare-looks.py and resized by
 * scripts/images.mjs.
 */
import type { Drop, ImageSource, Look, LookId } from "@/lib/types";
import { IMAGES } from "./images.generated";

type ImageKey = keyof typeof IMAGES;
type ModelKey = { [K in ImageKey]: (typeof IMAGES)[K] extends { figure: unknown } ? K : never }[ImageKey];

function img(key: ImageKey, alt: string): ImageSource {
  const m = IMAGES[key];
  return { base: m.base, widths: [...m.widths], aspect: m.aspect, avif: m.avif, alt };
}

/** Head-to-feet height of every figure, as a fraction of the hero frame. */
const FIGURE_H = 0.9;
const FIGURE_H_SM = 0.72;

/**
 * Framing from the measured figure (scripts/prepare-looks.py): every look gets
 * the same head-to-feet height, its feet on the frame's bottom line (`pad`
 * drops the image's transparent margin below it) and its stance centred on
 * the model axis, where the contact shadow sits (`x`).
 */
function fitFor(key: ModelKey): Look["fit"] {
  const f = IMAGES[key].figure;
  const span = f.feet - f.top;
  return {
    height: +(FIGURE_H / span).toFixed(4),
    heightSm: +(FIGURE_H_SM / span).toFixed(4),
    x: +((0.5 - f.x) * 100).toFixed(2),
    pad: +(1 - f.feet).toFixed(5),
  };
}

export const DROP: Drop = {
  id: "signal-lost",
  number: "01",
  name: "Signal Lost",
  season: "SS27",
  manifesto: "We don't fix the noise. We wear it.",
  story:
    "Cut in heavyweight cotton, washed until the seams speak. Four looks built around interference: the moments a signal breaks and something better leaks through.",
};

export const LOOKS: Look[] = [
  {
    id: "noise",
    index: 1,
    name: "NOISE",
    note: "Loud on purpose",
    colours: { frame: "#F36482", page: "#F7869B" },
    model: img(
      "look-01-noise",
      "Model with long dark hair in an oversized washed-brown tee with contrast stitching worn as a dress, a gold pendant chain and black, blue and pink high-top sneakers, standing square to camera.",
    ),
    thumb: img("thumb-noise", "Look 01, Noise"),
    productId: "sl-01-noise-tee",
    fit: fitFor("look-01-noise"),
  },
  {
    id: "pixel",
    index: 2,
    name: "PIXEL",
    note: "Resolution optional",
    colours: { frame: "#2F5BE3", page: "#4A72EA" },
    model: img(
      "look-02-pixel",
      "Model with slicked-back hair in an oversized chalk-white hooded jacket with a yellow-and-black arrow printed down the sleeve, black wide-leg trousers and black leather shoes, leaning back with one arm raised.",
    ),
    thumb: img("thumb-pixel", "Look 02, Pixel"),
    productId: "sl-02-pixel-chalk-jacket",
    fit: fitFor("look-02-pixel"),
  },
  {
    id: "static",
    index: 3,
    name: "STATIC",
    note: "Black on black on black",
    colours: { frame: "#1C1C1E", page: "#2A2A2D" },
    model: img(
      "look-03-static",
      "Model with shoulder-length dark hair in a plain black oversized tee, layered gold chains with a pendant, black jeans and black Converse sneakers, one hand in a pocket.",
    ),
    thumb: img("thumb-static", "Look 03, Static"),
    productId: "sl-03-static-set",
    fit: fitFor("look-03-static"),
  },
  {
    id: "signal",
    index: 4,
    name: "SIGNAL",
    note: "Pockets for everything",
    colours: { frame: "#C7F23B", page: "#D5F56A" },
    model: img(
      "look-04-signal",
      "Model with curly dark hair and a beard in an oversized white tee, a silver chain, olive cargo trousers with flap side pockets and white trainers, hands in pockets, leaning slightly.",
    ),
    thumb: img("thumb-signal", "Look 04, Signal"),
    productId: "sl-04-signal-cargo",
    fit: fitFor("look-04-signal"),
  },
];

export const DEFAULT_LOOK: LookId = "noise";

export const LOOK_IDS = LOOKS.map((l) => l.id);

export function isLookId(v: unknown): v is LookId {
  return typeof v === "string" && (LOOK_IDS as string[]).includes(v);
}

export function getLook(id: LookId): Look {
  return LOOKS.find((l) => l.id === id) ?? LOOKS[0];
}
