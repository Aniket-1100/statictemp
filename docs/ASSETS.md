# Assets

Everything listed under **Temporary** must be replaced before launch. Temporary files are named `TEMP-…` so they're easy to find.

## Hero look imagery: HD cut-outs (edited by us), not TEMP

The four model images are HD transparent cut-outs edited by us from Unsplash photographs, used under the [Unsplash License](https://unsplash.com/license) (free for commercial use, modification allowed, no attribution required; credited here anyway). None are Unsplash+ images. They are no longer temporary.

| Look | Master file | Photographer | Unsplash source | Licence |
|---|---|---|---|---|
| 01 NOISE | `assets/source/look-01-noise.png` | Anton K Wibowo | https://unsplash.com/photos/a-young-woman-in-an-oversized-t-shirt-and-sneakers-xsattfek-7A | Unsplash License |
| 02 PIXEL | `assets/source/look-02-pixel.png` | Eze Joseph | https://unsplash.com/photos/a-young-woman-in-a-white-hoodie-and-black-pants-Dcv_ddRPZq0 | Unsplash License |
| 03 STATIC | `assets/source/look-03-static.png` | Anton K Wibowo | Anton K Wibowo, Unsplash (same shoot as look 3's original photo, exact frame link to be confirmed). Original photo from that shoot: https://unsplash.com/photos/a-young-woman-wearing-black-clothes-on-a-white-background-pEcc6vGpm74 | Unsplash License |
| 04 SIGNAL | `assets/source/look-04-signal.png` | sattar kazemi | https://unsplash.com/photos/a-man-in-a-white-t-shirt-and-green-cargo-pants-f2wJYgTetqw | Unsplash License |

### Pipeline

1. `npm run images:prepare` (`python scripts/prepare-looks.py`, needs Pillow, NumPy, SciPy; the same command then fetches the TEMP photos and runs step 2): reads the masters in `assets/source/` (no background removal: they are already cut out) and writes `assets/looks/look-0N-<id>.png` plus `assets/looks/metrics.json` (both committed):
   - clears near-invisible leftover background (specks and haze with alpha ≤ 7/255, more than 6px from the figure) without changing the cut-out shape;
   - optional edge-colour fix (`FRINGE`), colour only, alpha untouched. **Used on 03 STATIC**: the white studio backdrop showed as a pale outline on the black field (edge pixels averaged RGB 147 against 79/62/55 for the hair beside them), so edge pixels brighter than the figure next to them take the figure's colour. NOISE, PIXEL and SIGNAL were checked at 100% on pink, blue and lime and needed nothing;
   - trims fully transparent margins, keeping an even margin of 0.6% of the figure height (14–15px);
   - measures head top, feet line, stance centre and head centre.
2. `npm run images` (also runs automatically before `npm run build`): sharp writes AVIF + WebP sizes with transparency (360–1280w, never upscaled) and 96/160px square thumbnails cropped on the head and upper body to `public/images/looks/`, plus `data/images.generated.ts` (widths, aspect ratio, figure measurements).
3. `data/looks.ts` (`fitFor`) turns the measurements into each look's framing: every figure is 0.9 × the frame height head to feet (0.72 on phones), the feet sit on the frame's bottom line, and the stance is centred on the contact shadow, so switching looks never changes the figure's size or position.

Sharpness: at 1920 on a 2× screen each look has at least 1 source pixel per screen pixel (noise 1.33×, pixel 1.17×, static 1.02×, signal 1.10×).

### Replacing or adding a look image

- Put a transparent PNG cut-out in `assets/source/` named `look-0N-<id>.png`, then run `npm run images:prepare && npm run images`. Nothing needs hand-tuning.
- If a raised arm sits above the head, add the head's columns to `HEAD_COLUMNS` in `scripts/prepare-looks.py` (as for PIXEL) so the head, not the hand, sets the figure height.
- Keep the masters in `assets/source/`, never in `public/`: everything in `public/` is copied to `out/` and deployed. Only the resized sizes in `public/images/looks/` are public.

## Temporary: editorial product, collection and story photos (TEMP)

Used by NEW IN, COLLECTIONS, 03 / HOW IT'S MADE and the TEMP product / collection pages until the brand shoots its own product photography. All are Unsplash photographs under the [Unsplash License](https://unsplash.com/license) (free for commercial use, modification allowed, no attribution required; credited here anyway). Licences checked on each photo page on 19 Dec 2026: every readable page says "Free to use under the Unsplash License". None are Unsplash+ (only `images.unsplash.com` files are used, never `plus.unsplash.com`).

| File | Used by | Photographer | Unsplash source | Licence |
|---|---|---|---|---|
| `TEMP-tee-black-studio` | N°01 | Bao Bao | https://unsplash.com/photos/mlKE8dEMc_8 | Unsplash License |
| `TEMP-set-black-back` | N°03 | Anton K Wibowo | https://unsplash.com/photos/_ZY7HxiSLNA | Unsplash License |
| `TEMP-cargo-pocket` | N°04 | Kyle Loftus | https://unsplash.com/photos/d5GlpSOAzzg | Unsplash License |
| `TEMP-denim-jacket-mid` | N°05 | Gilda Gonzàlez | https://unsplash.com/photos/qkrSdQ8VcBs | Unsplash License |
| `TEMP-denim-button` | N°05 | Tobias Olivier | https://unsplash.com/photos/Ydzg9ipWw5E | Unsplash License |
| `TEMP-denim-jacket-black` | N°05 | Toa Heftiba | https://unsplash.com/photos/chn-__w4I3M | Unsplash License |
| `TEMP-denim-seam-dark` | N°05 | Saifee Art | https://unsplash.com/photos/B6iH7VqPHUM | Unsplash License |
| `TEMP-jeans-light-studio` | N°06 | Marlon Alves | https://unsplash.com/photos/IucjGzKvxno | Unsplash License (page not readable by our checker; served from the free images.unsplash.com path, confirm before launch) |
| `TEMP-denim-knee-wash` | N°06 | Daniel | https://unsplash.com/photos/OtgxvtVYKB4 | Unsplash License |
| `TEMP-jeans-indigo-stool` | N°06 | Christian Agbede | https://unsplash.com/photos/T20EANCx8Zw | Unsplash License |
| `TEMP-denim-indigo-weave` | N°06 | Saifee Art | https://unsplash.com/photos/XwEp7i7e1iM | Unsplash License |
| `TEMP-vest-sand` | N°07 | Olumide Adekunle | https://unsplash.com/photos/7ZSWEk3FDdY | Unsplash License |
| `TEMP-twill-collar` | N°07 | Thanos Pal | https://unsplash.com/photos/TzOFHGBBKcU | Unsplash License |
| `TEMP-overshirt-indigo` | N°08 | Enes Dogan | https://unsplash.com/photos/lib3J0LNnQ0 | Unsplash License |
| `TEMP-denim-waistband` | N°08 | Mark Naberezhnykh | https://unsplash.com/photos/rkM1BcYHk-A | Unsplash License |
| `TEMP-shell-black-front` | N°09 | CHIBUIKE OKEKE | https://unsplash.com/photos/nu9G9SgOkd0 | Unsplash License |
| `TEMP-shell-black-side` | N°09 | CHIBUIKE OKEKE | https://unsplash.com/photos/1V_hA_LlkjA | Unsplash License |
| `TEMP-longsleeve-black` | N°10 | 花見 瀬田 | https://unsplash.com/photos/_q1F356xF48 | Unsplash License |
| `TEMP-longsleeve-black-detail` | N°10 | 花見 瀬田 | https://unsplash.com/photos/_q1F356xF48 | Detail crop of TEMP-longsleeve-black |
| `TEMP-tee-black-crop` | N°01 | Luis Quintero | https://unsplash.com/photos/3qqiMT2LdR8 | Unsplash License |
| `TEMP-longsleeve-bone` | N°10 | Mediamodifier | https://unsplash.com/photos/BFw2dgUN3EE | Unsplash License |
| `TEMP-longsleeve-bone-detail` | N°10 | Mediamodifier | https://unsplash.com/photos/BFw2dgUN3EE | Detail crop of TEMP-longsleeve-bone |
| `TEMP-tees-folded` | N°01 | TuanAnh Blue | https://unsplash.com/photos/W-xN3466GfI | Unsplash License |
| `TEMP-beanie-black` | N°11 | Quantumn | https://unsplash.com/photos/6YADzQsnkv4 | Unsplash License |
| `TEMP-knit-grey` | N°11 | Meg | https://unsplash.com/photos/Bzy4mTtpafw | Unsplash License |
| `TEMP-bag-worn` | N°12 | Noman Khan | https://unsplash.com/photos/J9PGbtyQ08Q | Unsplash License |
| `TEMP-bag-flat` | N°12 | Maryam Nemati | https://unsplash.com/photos/hWs4qKwJkD4 | Unsplash License |
| `TEMP-collection-oversized` | C—01 Oversized Essentials | Christian Agbede | https://unsplash.com/photos/fRuyDoyQAfU | Unsplash License |
| `TEMP-collection-denim` | C—02 Washed Denim | Godfred Kwakye | https://unsplash.com/photos/MWwXR5YPRM8 | Unsplash License |
| `TEMP-story-studio-rail` | 03 / HOW IT'S MADE (brand story) | Luiz Rogério Nunes | https://unsplash.com/photos/c1PUO_v5vyU | Unsplash License (checked 20 Dec 2026) |

The story photo stands in for a behind-the-scenes shot of the brand's own studio (garments on a rail in natural light). Replace it with a real one from the brand's studio or production.

"Detail crop" entries are a second, closer crop of the same downloaded photo (no extra file is fetched).

### Pipeline

- Sources, crop ratio and focal point for each photo live in `scripts/temp-photos.mjs`. Products and the featured piece are cropped to **4:5**, collections to **3:4** (on desktop the panels crop freely with `object-fit: cover`). The story photo is cropped to **4:5** at up to 1920w (`maxW` in its entry): on desktop it fills half the window at 110svh, so it also crops freely there.
- `npm run images:prepare` downloads any missing photo into `assets/temp/raw/TEMP-<name>.jpg` (gitignored, never deployed), and `npm run images` (also run before every build, which fetches anything still missing) crops and writes AVIF + WebP to `public/images/temp/TEMP-<name>-<w>.*`: 320–1280w for cards, up to 1920w for collections and the story photo, never upscaled.
- To replace one: change its entry in `scripts/temp-photos.mjs` (or drop your own JPEG in `assets/temp/raw/` under the same name), run `npm run images`, then update this table. To retire TEMP photos entirely, point `data/products.ts` / `data/collections.ts` at your own images and delete the entries.

## Product shots of the look cut-outs (ours, not TEMP)

`public/images/products/product-look-0N-<id>-<w>.*`: generated by `scripts/images.mjs` from the hero cut-outs above (credits as above). Each figure sits on the plain studio tone `#E4E0D7` at 4:5, the same height and floor line on every card. Used as the main image of N°01–N°04.

`product-look-02-pixel-detail-<w>.*`: a 4:5 close-up of the Pixel Chalk Jacket (sleeve arrow, chest and zip) cut from the full-resolution look 02 master on the same studio tone, used as N°02's alternate image. Its crop is set in `DETAILS` in `scripts/images.mjs`.

## Fonts (self-hosted, SIL Open Font License 1.1)

| Family | File | Use |
|---|---|---|
| Big Shoulders Display (variable 100–900, latin) | `public/fonts/BigShouldersDisplay-latin-var.woff2` | Display words, drop label, mobile menu |
| Space Grotesk (variable 300–700, latin) | `public/fonts/SpaceGrotesk-latin-var.woff2` | UI and body |
| Space Mono 400 / 700 (latin) | `public/fonts/SpaceMono-400-latin.woff2`, `SpaceMono-700-latin.woff2` | Metadata, prices, labels |
| Space Grotesk, ₹ only | `public/fonts/SpaceGrotesk-inr-var.woff2` | U+20B9 via `unicode-range` in prices (868 bytes, subset with fontTools). Space Mono's own ₹ reads as a block at 15px. |

Downloaded from Google Fonts' WOFF2 latin subsets.

## Generated in-house (not temporary)

- `public/grain.png`: 160×160 static noise tile for the film grain (5% opacity).
- STATIC logo mark: original SVG in `components/layout/LogoMark.tsx`.

## Reference material (not shipped)

- `docs/reference/`: the pink template screenshots, the glyth reference and the original template HTML. Layout references only. Nothing from them is used in the build.
