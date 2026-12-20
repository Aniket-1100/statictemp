// Build-time responsive images (static export has no image server).
// Reads the prepared look cut-outs from assets/looks/ (scripts/prepare-looks.py
// makes them from the HD masters in assets/source/) and writes:
//   public/images/looks/look-0N-<id>-<w>.webp / .avif   (model sizes)
//   public/images/looks/thumb-<id>-<w>.webp / .avif     (square head/torso crops)
//   public/images/products/product-look-0N-<id>-<w>.*  (4:5 studio shots of the cut-outs)
//   public/images/temp/TEMP-<name>-<w>.*  (TEMP Unsplash photos, cropped; see temp-photos.mjs)
//   data/images.generated.ts  (typed manifest: widths, aspect, figure metrics)
// Skips work when outputs are newer than their source.
import sharp from "sharp";
import { readdir, readFile, stat, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { TEMP_PHOTOS, fetchTempPhotos, rawPath } from "./temp-photos.mjs";

const SRC = path.resolve("assets/looks");
const OUT = path.resolve("public/images/looks");
const PUBLIC_BASE = "/images/looks";
const METRICS = JSON.parse(await readFile(path.join(SRC, "metrics.json"), "utf8"));
const MODEL_WIDTHS = [360, 540, 720, 960, 1280];
const THUMB_WIDTHS = [96, 160];

await mkdir(OUT, { recursive: true });

async function newer(src, out) {
  try {
    const [a, b] = await Promise.all([stat(src), stat(out)]);
    return b.mtimeMs >= a.mtimeMs;
  } catch {
    return false;
  }
}

async function emit(pipeline, name, w, srcPath) {
  const webp = path.join(OUT, `${name}-${w}.webp`);
  const avif = path.join(OUT, `${name}-${w}.avif`);
  if (!(await newer(srcPath, webp))) {
    await pipeline.clone().webp({ quality: 80, alphaQuality: 90, effort: 5 }).toFile(webp);
  }
  if (!(await newer(srcPath, avif))) {
    await pipeline.clone().avif({ quality: 52, effort: 4 }).toFile(avif);
  }
}

const manifest = {};
const files = (await readdir(SRC)).filter((f) => f.endsWith(".png")).sort();

for (const file of files) {
  const srcPath = path.join(SRC, file);
  const name = path.basename(file, ".png"); // look-01-noise
  const meta = await sharp(srcPath).metadata();
  const aspect = +(meta.width / meta.height).toFixed(4);
  const fig = METRICS[name];
  if (!fig) throw new Error(`No metrics for ${name}: run npm run images:prepare`);

  // Model sizes (width-based; never upscale)
  const widths = MODEL_WIDTHS.filter((w) => w <= meta.width);
  for (const w of widths) {
    await emit(sharp(srcPath).resize({ width: w }), name, w, srcPath);
  }
  manifest[name] = {
    base: `${PUBLIC_BASE}/${name}`,
    widths,
    aspect,
    avif: true,
    // fractions of the image: head top, feet line, stance centre
    figure: { top: fig.headTop, feet: fig.feet, x: fig.feetX },
  };

  // Thumbnail: square crop of head + torso centred on the head, kept
  // transparent so the button can show each look's own colour behind it.
  const look = name.replace(/^look-\d+-/, "");
  const thumbName = `thumb-${look}`;
  const figH = (fig.feet - fig.headTop) * meta.height;
  const side = Math.min(meta.width, Math.round(figH * 0.42));
  const headX = fig.headX * meta.width;
  const left = Math.min(meta.width - side, Math.max(0, Math.round(headX - side / 2)));
  const top = Math.max(0, Math.round(fig.headTop * meta.height - fig.margin));
  const crop = sharp(srcPath).extract({ left, top, width: side, height: side });
  for (const w of THUMB_WIDTHS) {
    await emit(crop.clone().resize({ width: w, height: w }), thumbName, w, srcPath);
  }
  manifest[thumbName] = { base: `${PUBLIC_BASE}/${thumbName}`, widths: THUMB_WIDTHS, aspect: 1, avif: true };

  console.log(`✓ ${name} ${meta.width}×${meta.height} → ${widths.join(", ")}`);
}

// ── Product shots of the look cut-outs (ours, not TEMP) ─────────────────────
// Each look's cut-out on a plain studio tone, 4:5, feet on a common floor
// line, so the first four products read like one studio shoot.
const PRODUCT_OUT = path.resolve("public/images/products");
const PRODUCT_BASE = "/images/products";
const STUDIO = "#E4E0D7";
const CARD_W = 1280;
const CARD_H = 1600;
const CARD_WIDTHS = [320, 480, 640, 960, 1280];
await mkdir(PRODUCT_OUT, { recursive: true });
// Close-ups: [left, top, width] as fractions of the full 4:5 card above
const DETAILS = {
  "look-02-pixel": { name: "product-look-02-pixel-detail", rect: [0.31, 0.17, 0.44] }, // sleeve arrow + chest
};

async function emitTo(dir, pipeline, name, w, srcPath, q = {}) {
  const webp = path.join(dir, `${name}-${w}.webp`);
  const avif = path.join(dir, `${name}-${w}.avif`);
  if (!(await newer(srcPath, webp))) await pipeline.clone().webp({ quality: q.webp ?? 78, effort: 5 }).toFile(webp);
  if (!(await newer(srcPath, avif))) await pipeline.clone().avif({ quality: q.avif ?? 50, effort: 4 }).toFile(avif);
}

for (const file of files) {
  const srcPath = path.join(SRC, file);
  const name = `product-${path.basename(file, ".png")}`; // product-look-01-noise
  const fig = METRICS[path.basename(file, ".png")];
  const meta = await sharp(srcPath).metadata();
  // head-to-feet = 84% of the card, feet line at 94%
  const scale = (CARD_H * 0.84) / ((fig.feet - fig.headTop) * meta.height);
  const w = Math.round(meta.width * scale);
  const h = Math.round(meta.height * scale);
  const left = Math.round(CARD_W / 2 - fig.feetX * w);
  const top = Math.round(CARD_H * 0.94 - fig.feet * h);
  const figure = await sharp(srcPath).resize({ width: w, height: h }).png().toBuffer();
  const card = await sharp({ create: { width: CARD_W, height: CARD_H, channels: 3, background: STUDIO } })
    .composite([{ input: figure, left, top }])
    .png()
    .toBuffer();
  const widths = CARD_WIDTHS;
  for (const cw of widths) await emitTo(PRODUCT_OUT, sharp(card).resize({ width: cw }), name, cw, srcPath);
  manifest[name] = { base: `${PRODUCT_BASE}/${name}`, widths, aspect: 0.8, avif: true };
  console.log(`✓ ${name} → ${widths.join(", ")}`);

  // Garment close-up from the same cut-out, cut from the full-resolution
  // master (not the downsized card) on the same studio tone, 4:5.
  const detail = DETAILS[path.basename(file, ".png")];
  if (detail) {
    const [fx, fy, fw] = detail.rect; // fractions of the full card
    const sx = Math.round((fx * CARD_W - left) / scale);
    const sy = Math.round((fy * CARD_H - top) / scale);
    const sw = Math.round((fw * CARD_W) / scale);
    const sh = Math.round(sw * 1.25);
    const pad = {
      left: Math.max(0, -sx),
      top: Math.max(0, -sy),
      right: Math.max(0, sx + sw - meta.width),
      bottom: Math.max(0, sy + sh - meta.height),
    };
    const flat = await sharp(srcPath).flatten({ background: STUDIO }).extend({ ...pad, background: STUDIO }).png().toBuffer();
    const crop = sharp(flat).extract({ left: sx + pad.left, top: sy + pad.top, width: sw, height: sh });
    const dw = CARD_WIDTHS.filter((cw) => cw <= sw);
    for (const cw of dw) await emitTo(PRODUCT_OUT, crop.clone().resize({ width: cw }), detail.name, cw, srcPath);
    manifest[detail.name] = { base: `${PRODUCT_BASE}/${detail.name}`, widths: dw, aspect: 0.8, avif: true };
    console.log(`✓ ${detail.name} ${sw}×${sh} → ${dw.join(", ")}`);
  }
}

// ── TEMP editorial photos (Unsplash placeholders) ──────────────────────────
// Sources and credits: scripts/temp-photos.mjs + docs/ASSETS.md. Missing
// downloads are fetched first, so a fresh clone builds without extra steps.
const fetched = await fetchTempPhotos();
if (fetched.length) console.log(`fetched TEMP: ${fetched.join(", ")}`);
const TEMP_OUT = path.resolve("public/images/temp");
const TEMP_BASE = "/images/temp";
const TEMP_WIDTHS = [320, 480, 640, 960, 1280, 1600, 1920];
await mkdir(TEMP_OUT, { recursive: true });

for (const p of TEMP_PHOTOS) {
  const srcPath = rawPath(p);
  const meta = await sharp(srcPath).metadata();
  const zoom = p.zoom ?? 1;
  let cw = Math.min(meta.width, meta.height * p.ratio) / zoom;
  let ch = cw / p.ratio;
  cw = Math.round(cw);
  ch = Math.round(ch);
  const clamp = (v, max) => Math.max(0, Math.min(max, Math.round(v)));
  const left = clamp(p.focus[0] * meta.width - cw / 2, meta.width - cw);
  const top = clamp(p.focus[1] * meta.height - ch / 2, meta.height - ch);
  const crop = sharp(srcPath).extract({ left, top, width: cw, height: ch });
  const name = `TEMP-${p.name}`;
  const maxW = p.maxW ?? (p.ratio < 0.79 ? 1920 : 1280); // cards never show wider than ~640 css px
  const widths = TEMP_WIDTHS.filter((w) => w <= cw && w <= maxW);
  for (const w of widths) await emitTo(TEMP_OUT, crop.clone().resize({ width: w }), name, w, srcPath);
  manifest[name] = { base: `${TEMP_BASE}/${name}`, widths, aspect: +p.ratio.toFixed(4), avif: true };
  console.log(`✓ ${name} ${cw}×${ch} → ${widths.join(", ")}`);
}

const ts = `// AUTO-GENERATED by scripts/images.mjs — do not edit.
export const IMAGES = ${JSON.stringify(manifest, null, 2)} as const;
`;
await writeFile(path.resolve("data/images.generated.ts"), ts);
console.log(`→ data/images.generated.ts (${Object.keys(manifest).length} entries)`);
