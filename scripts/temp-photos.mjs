// ⚠ TEMP editorial photography — placeholders until the brand's own shoot.
//
// Every photo below is from Unsplash, published under the Unsplash License
// (free for commercial use, no attribution required; credited anyway in
// docs/ASSETS.md). Only images.unsplash.com photos are listed: Unsplash+
// (plus.unsplash.com) images are paid and must not be used.
//
//   node scripts/temp-photos.mjs   (also run by npm run images:prepare and,
//                                   for missing files only, by npm run images)
//
// Downloads each source once into assets/temp/raw/TEMP-<name>.jpg (gitignored,
// never deployed). scripts/images.mjs crops them to the layout ratio
// (`ratio`, w/h) around the focal point (`focus`, fractions of the photo)
// and writes responsive WebP/AVIF to public/images/temp/.
import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const RAW_DIR = path.resolve("assets/temp/raw");

const P45 = 4 / 5; // products + featured
const C34 = 3 / 4; // collection panels (cropped freely on desktop via object-fit)

/** `from`: a second crop (close-up) of another entry's photo, no extra download.
 * @type {{name:string,id?:string,page?:string,by?:string,from?:string,ratio:number,focus:[number,number],zoom?:number,w?:number,maxW?:number,alt:string}[]} */
export const TEMP_PHOTOS = [
  // N°01 Noise Oversized Tee
  { name: "tee-black-studio", id: "1627225925683-1da7021732ea", page: "mlKE8dEMc_8", by: "Bao Bao", ratio: P45, focus: [0.5, 0.42], alt: "Model in a black oversized tee against a pale studio wall" },
  // N°03 Static set (same shoot as look 3)
  { name: "set-black-back", id: "1780566036313-1f12261769e8", page: "_ZY7HxiSLNA", by: "Anton K Wibowo", ratio: P45, focus: [0.5, 0.6], alt: "Back view of the black tee and wide trousers, model crouching in a white studio" },
  // N°04 Signal Cargo
  { name: "cargo-pocket", id: "1548883354-7622d03aca27", page: "d5GlpSOAzzg", by: "Kyle Loftus", ratio: P45, focus: [0.5, 0.55], alt: "Close-up of a dark cargo trouser leg and side pocket" },
  // N°05 Washed Denim Jacket (featured)
  { name: "denim-jacket-mid", id: "1711594106107-f73a34bfd693", page: "qkrSdQ8VcBs", by: "Gilda Gonzàlez", ratio: P45, focus: [0.5, 0.45], alt: "Model leaning forward in a mid-wash denim jacket, studio light" },
  { name: "denim-button", id: "1572122936109-ce84b9cd5439", page: "Ydzg9ipWw5E", by: "Tobias Olivier", ratio: P45, focus: [0.55, 0.5], alt: "Close-up of a metal shank button and faded denim" },
  { name: "denim-jacket-black", id: "1549237511-bbe6a0979d6a", page: "chn-__w4I3M", by: "Toa Heftiba", ratio: P45, focus: [0.5, 0.5], alt: "Model in a black denim jacket with a shearling collar against ribbed metal" },
  { name: "denim-seam-dark", id: "1770795946066-231870391dde", page: "B6iH7VqPHUM", by: "Saifee Art", ratio: P45, focus: [0.5, 0.5], alt: "Close-up of a top-stitched seam on dark denim" },
  // N°06 Wide-Leg Jeans
  { name: "jeans-light-studio", id: "1683126257977-5142e52acc7e", page: "IucjGzKvxno", by: "Marlon Alves", ratio: P45, focus: [0.5, 0.55], alt: "Model in light-wash wide-leg jeans and a white tee, studio" },
  { name: "denim-knee-wash", id: "1616411598297-e0053c6ee59d", page: "OtgxvtVYKB4", by: "Daniel", ratio: P45, focus: [0.5, 0.5], alt: "Close-up of washed denim creasing at the knee" },
  { name: "jeans-indigo-stool", id: "1764069414645-e05570fc96ac", page: "T20EANCx8Zw", by: "Christian Agbede", ratio: P45, focus: [0.5, 0.55], alt: "Model on a stool in loose indigo jeans and a white hoodie, studio" },
  { name: "denim-indigo-weave", id: "1770795945883-96c07ae379dc", page: "XwEp7i7e1iM", by: "Saifee Art", ratio: P45, focus: [0.5, 0.5], alt: "Close-up of raw indigo denim weave" },
  // N°07 Utility Vest (sold out)
  { name: "vest-sand", id: "1774346091844-627acb1ad9d3", page: "7ZSWEk3FDdY", by: "Olumide Adekunle", ratio: P45, focus: [0.5, 0.5], alt: "Seated model in a sand utility vest with many pockets" },
  { name: "twill-collar", id: "1586689311267-e88bb0509995", page: "TzOFHGBBKcU", by: "Thanos Pal", ratio: P45, focus: [0.5, 0.5], alt: "Close-up of cotton twill, collar and button" },
  // N°08 Patchwork Overshirt
  { name: "overshirt-indigo", id: "1788641819208-e0a726be51eb", page: "lib3J0LNnQ0", by: "Enes Dogan", ratio: P45, focus: [0.5, 0.45], alt: "Model in a patchwork indigo overshirt and jeans on a street" },
  { name: "denim-waistband", id: "1763686745848-612259e8897d", page: "rkM1BcYHk-A", by: "Mark Naberezhnykh", ratio: P45, focus: [0.45, 0.5], alt: "Close-up of a denim waistband and leather patch" },
  // N°09 Shell Jacket
  { name: "shell-black-front", id: "1797033487261-395f3501fe7c", page: "nu9G9SgOkd0", by: "CHIBUIKE OKEKE", ratio: P45, focus: [0.5, 0.45], alt: "Model in a long black shell jacket and sunglasses outdoors" },
  { name: "shell-black-side", id: "1797033487178-0d1b83016dbf", page: "1V_hA_LlkjA", by: "CHIBUIKE OKEKE", ratio: P45, focus: [0.5, 0.5], alt: "Model leaning on a post in a black shell jacket" },
  // N°10 Long-Sleeve Tee
  { name: "longsleeve-black", id: "1699282022178-293b6658b45d", page: "_q1F356xF48", by: "花見 瀬田", ratio: P45, focus: [0.5, 0.5], alt: "Model in a black long-sleeve tee against a white wall" },
  { name: "longsleeve-black-detail", from: "longsleeve-black", ratio: P45, focus: [0.4, 0.66], zoom: 1.6, alt: "Close-up of the shoulder seam and rib neckline of a black long-sleeve tee" },
  { name: "tee-black-crop", id: "1571455786673-9d9d6c194f90", page: "3qqiMT2LdR8", by: "Luis Quintero", ratio: P45, focus: [0.5, 0.5], alt: "Close crop of a black cotton tee on a model" },
  { name: "longsleeve-bone", id: "1671438118257-cefa6c86fd50", page: "BFw2dgUN3EE", by: "Mediamodifier", ratio: P45, focus: [0.5, 0.45], alt: "Model in a bone long-sleeve tee and white jeans, studio" },
  { name: "longsleeve-bone-detail", from: "longsleeve-bone", ratio: P45, focus: [0.6, 0.5], zoom: 2, alt: "Close-up of a bone long-sleeve tee sleeve and hem" },
  { name: "tees-folded", id: "1716541425103-fcfd4bf88c27", page: "W-xN3466GfI", by: "TuanAnh Blue", ratio: P45, focus: [0.5, 0.45], alt: "Folded tees in grey and white, collars stacked" },
  // N°11 Ribbed Beanie
  { name: "beanie-black", id: "1704867709700-3e270bdf3b9a", page: "6YADzQsnkv4", by: "Quantumn", ratio: P45, focus: [0.5, 0.4], alt: "Model in a black ribbed beanie and sunglasses, black and white" },
  { name: "knit-grey", id: "1776617587745-0d0fac260555", page: "Bzy4mTtpafw", by: "Meg", ratio: P45, focus: [0.5, 0.5], alt: "Close-up of soft grey knit" },
  // N°12 Crossbody Bag
  { name: "bag-worn", id: "1709898838174-83c3e155654c", page: "J9PGbtyQ08Q", by: "Noman Khan", ratio: P45, focus: [0.45, 0.6], alt: "Black leather crossbody bag worn over a cream sweatshirt" },
  { name: "bag-flat", id: "1620786514669-06e2340fce71", page: "hWs4qKwJkD4", by: "Maryam Nemati", ratio: P45, focus: [0.5, 0.5], alt: "Black leather crossbody bag with zip and strap on white" },
  // Brand story (03 / HOW IT'S MADE): shown up to half the window wide on desktop
  { name: "story-studio-rail", id: "1788500304966-2c60274a5de7", page: "c1PUO_v5vyU", by: "Luiz Rogério Nunes", ratio: P45, focus: [0.5, 0.45], w: 2400, maxW: 1920, alt: "A ribbed sand jumper, a cream henley and a brown suede zip jacket on wooden hangers on a white frame rail, low afternoon sun throwing window shadows" },
  // Collections
  { name: "collection-oversized", id: "1764069414718-e2209c869438", page: "fRuyDoyQAfU", by: "Christian Agbede", ratio: C34, focus: [0.5, 0.5], w: 2400, alt: "Model in an oversized white hoodie and loose jeans on a studio stool" },
  { name: "collection-denim", id: "1756451182421-d2a1961638c9", page: "MWwXR5YPRM8", by: "Godfred Kwakye", ratio: C34, focus: [0.5, 0.5], w: 2400, alt: "Model reclining in a washed denim jacket and wide jeans, grey studio" },
];

export const rawPath = (p) => path.join(RAW_DIR, `TEMP-${p.from ?? p.name}.jpg`);
const cdn = (p) => `https://images.unsplash.com/photo-${p.id}?w=${p.w ?? 1600}&q=85&fm=jpg&fit=max`;

async function exists(f) {
  try {
    return (await stat(f)).size > 0;
  } catch {
    return false;
  }
}

async function download(p, tries = 4) {
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await fetch(cdn(p), { signal: AbortSignal.timeout(90_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await writeFile(rawPath(p), Buffer.from(await res.arrayBuffer()));
      return;
    } catch (e) {
      if (i === tries) throw new Error(`TEMP-${p.name}: ${e.message}`);
    }
  }
}

/** Downloads any missing TEMP source photo. Returns the names fetched. */
export async function fetchTempPhotos({ force = false } = {}) {
  await mkdir(RAW_DIR, { recursive: true });
  const todo = [];
  for (const p of TEMP_PHOTOS) if (!p.from && (force || !(await exists(rawPath(p))))) todo.push(p);
  // a few at a time: the CDN is fine with it, slow links are not
  for (let i = 0; i < todo.length; i += 4) {
    await Promise.all(todo.slice(i, i + 4).map((p) => download(p)));
  }
  return todo.map((p) => p.name);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const got = await fetchTempPhotos({ force: process.argv.includes("--force") });
  console.log(got.length ? `fetched ${got.length}: ${got.join(", ")}` : "TEMP photos: all present");
}
