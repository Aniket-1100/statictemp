# STATIC / Signal Lost

The application remains a Next.js static export. Run `npm run check` to lint, type-check, generate images, build and supply the dot-separated router files used by the browser on Windows. Firebase Hosting serves `out/` with trailing slashes. Keep asset licences in README and docs/ASSETS.md.

## Break the Signal / v1.1 candidate

Pending visual approval. The package and lockfile stay at 1.0.0. This workspace's `out/` contains the candidate. No production deployment, push or commit was made. The previous export is available locally under `.qa/v1-baseline/out/`.

### Review files

- [Desktop recording](screens/intro/desktop.mp4) and [phone recording](screens/intro/mobile.mp4) show the actual browser surface. Silent H.264, 30 fps, 4.8 seconds including the handoff. The videos are review files and never ship to the shopper.
- [Desktop before and after](screens/intro/compare-1280.png) and [phone before and after](screens/intro/compare-390.png) show v1.0 on top and the candidate below. Baseline screenshots use elapsed time after DOMContentLoaded. The new shots use the CSS animation clock for reproducibility.
- [Desktop timeline](screens/intro/proof-1280.png) and [phone timeline](screens/intro/proof-390.png) include 0.30, 0.90, 1.20, 1.80, 2.50, 3.20, 3.60 and 3.80 seconds and the final homepage. All ten sizes have sheets in [the intro folder](screens/intro/).
- [Motion specification](TIMING.md), [live timing samples](intro-playback.json) and [paired Lighthouse results](intro-lighthouse.json).

### Code and assets

| Files | Role |
|---|---|
| `app/layout.tsx`, `app/page.tsx`, `app/globals.css` | Homepage entry rules, first-visit Pixel preload, component placement and styles |
| `components/intro/BrandIntro.tsx`, `styles/ident.css` | Native dialog, short parser-time bootstrap and responsive animation cues |
| `components/hero/Hero.tsx`, `styles/globals.css` | Remove the old loader, retain the normal returning-visit entrance, start the orbit after the film, use a stepped Pixel mask |
| `components/store/Poster.tsx`, `styles/campaign.css` | Drawn poster proof, contact-strip reveal and one footer scan |
| `public/film-stock.svg` | Original sparse scratches and dust. The existing grain, Noise and Pixel cutouts, S emblem and three font families are reused. Other marks are inline SVG. |
| `scripts/intro-check.mjs`, `scripts/intro-frames.mjs`, `scripts/intro-record.mjs`, `scripts/intro-benchmark.mjs`, `scripts/profile.mjs` | Behaviour tests, timed stills, recordings, performance measurements and post-intro regression tests |
| `docs/TIMING.md`, `docs/CODEX-HANDOVER.md` | Motion and release notes |

No new application dependency. The single CSS timeline can run while React loads. Native dialog focus isolation and Skip work without waiting for hydration. The original GSAP code still drives the shop and hero. No extra font, WebGL scene, audio, third-party script or video request. Select the look with `/?look=signal`, for example. To replay for review, open the homepage in a fresh tab without an opener or clear only `static:intro-seen` in session storage and reload. Deep links, reduced motion, missing modal support and unavailable session storage bypass the film.

### Candidate checks

Use the production export and the existing QA setup below. The recorder also uses a local ffmpeg binary. Allow the Lighthouse job to run on its own.

```powershell
node scripts/intro-check.mjs 4633
node scripts/intro-frames.mjs 4631
node scripts/intro-record.mjs 4634
node scripts/profile.mjs 4643
node scripts/intro-benchmark.mjs 4632 5
```

Live playback in Chrome finished in 3.800–3.807 seconds across 320, 360, 390, 430, 768, 1024, 1280, 1440, 1920 and landscape 844 × 390. The script observed 87–125 animation frame callbacks per second across the ten samples. These are browser callbacks, not a guarantee of presented frames on a physical phone. In the separate 10-second scroll profile, the browser averaged 130 callbacks per second with no observed long tasks. The motion test also exercised rapid switches, divider dragging and keyboard operation, image zoom and filters.

The release checks covered native Escape, keyboard focus, touch and mouse dismissal, a cancelled animation, reduced motion, suppressed client bundles, JavaScript disabled, a mid-film refresh, resize and orientation, direct product entry, internal navigation, back and forward navigation and all four looks. Build, TypeScript, lint, contrast and shopping checks passed. The Firebase Hosting emulator verified 32 routes, 416 asset responses, 1,749 link instances, the 404 response and immutable caching.

### Candidate performance

Lighthouse 13.9.1 ran five pairs per device class against the local export. Each pair used a new tab for the first run and kept the same tab and browser storage for the repeat. The harness checked that the film actually started on the first visit and stayed off on the repeat. Performance reflects that visit, including any browser caching. Medians are calculated independently for each column.

| Visit | Performance | Accessibility | LCP | CLS | Total blocking time |
|---|---:|---:|---:|---:|---:|
| Original v1.0 mobile baseline | 98 | 100 | 1.298 s | 0.00109 | 145.5 ms |
| Candidate mobile first | 97 | 100 | 1.384 s | 0.00425 | 188.5 ms |
| Candidate mobile repeat | 92 | 100 | 1.056 s | 0 | 357.5 ms |
| Original v1.0 desktop baseline | 100 | 100 | 0.319 s | 0.00043 | 0 ms |
| Candidate desktop first | 100 | 100 | 0.353 s | 0.00216 | 20.5 ms |
| Candidate desktop repeat | 100 | 100 | 0.266 s | 0 | 0 ms |

The first mobile test during development measured 3.08 s LCP for the Pixel image. The final version requests the responsive Pixel candidate earlier on eligible homepage visits. The returning mobile median fell short of 95. Its largest paint arrived sooner, but main-thread blocking was higher. Mobile performance scores ranged from 88 to 99 on first visits and 83 to 93 on repeats. All desktop runs scored 100. These are local lab measurements. The film is skippable at once, and the unskipped reveal completes at 3.8 seconds even when the largest paint metric is earlier.

A [separate paired control](intro-v1-control.json) ran the same mobile settings on the preserved v1.0 export. Its medians were 99 on first loads and 93 on repeat loads. The one-point repeat difference falls within the observed run-to-run variability. There was no comparable repeat-visit measurement in the original v1.0 report.

## Preserved v1.0 handover

## Creative review

The first review found that the four hero cutouts disappeared from the rest of the shopping journey. The original lookbook repeated the About posters, product photos lacked an inspectable detail view and most pages used the same oversized heading above empty space. The new layouts use campaign portraits as navigation, with restrained controls on paper for shopping and full colour fields for editorial imagery.

- [Before, all routes](screens/refine/before/pages.png) and [after, all routes](screens/refine/after/pages.png)
- [Before, homepage](screens/refine/before/home.png) and [after, homepage](screens/refine/after/home.png)
- [Before, lookbook](screens/refine/before/lookbook.png) and [after, lookbook](screens/refine/after/lookbook.png)
- [Four mobile spreads](screens/refine/after/films.png), [mobile shopping](screens/refine/after/mobile.png), [hero switch](screens/refine/after/switch.png) and [divider transition](screens/refine/after/splice.png)

## Implementation map

- `components/hero/Hero.tsx` preserves the per-look framing variables during interrupted switches. The orbit uses direct transform writes on its existing visibility-gated ticker. `styles/globals.css` allocates a separate tablet band for the title.
- `components/store/Exposure.tsx`, `app/page.tsx` and `app/lookbook/page.tsx` share a native range control. Slide to compare a cutout against a monochrome crop. Noise uses tilted type, Pixel isolates the sleeve, Static uses a fine outline and Signal crops to the pocket. The active campaign can be shared through the lookbook query string.
- `components/store/ContactStrip.tsx` links portraits to the matching spreads. `StorePage.tsx` provides the shopping masthead. `Catalog.tsx` combines search and size with price, stock and colour filters. The catalogue uses its existing product-level stock model.
- `Gallery.tsx` and `Detail.tsx` provide zoom and image selection. `Bag.tsx` animates quantity and receipt changes. `styles/campaign.css` and [timings](TIMING.md) cover responsive geometry, masks and motion preferences.
- The project uses the existing photo pipeline, local fonts, CSS timelines and GSAP. The QA tools live under ignored `.qa/` and add no runtime packages.

## Reproducing QA

Run these from the workspace after a production build. Use Chrome for profiling. A browser channel of msedge also works with the shopping suite.

```powershell
npm.cmd run check
node scripts/contrast.mjs
node scripts/store-check.mjs 4582
node scripts/profile.mjs 4593
node scripts/visual.mjs 4591 after
npm.cmd install --prefix .qa/bench --no-save lighthouse@13.9.1
node scripts/benchmark.mjs 4592 5
```

The visual suite captures all 32 routes at 1280 pixels. It checks overflow and the root look on all routes at 1024 pixels for all four query values. It also exercises the homepage and selected shopping and help pages at 320, 360, 390, 430, 768, 1024, 1280, 1440 and 1920 pixels and landscape 844 × 390. The mobile suite uses browser emulation. Screenshots use reduced motion for repeatability. The separate profile captures intermediate states with motion enabled.

## Results on the production export

Five local Lighthouse 13.9.1 homepage runs per mode, using simulated throttling and the default mobile or desktop preset. Each column is the median of its five measurements. The [individual scores and metrics](lighthouse.json) are retained alongside this report.

| Mode | Performance | Accessibility | LCP | CLS | Total blocking time |
|---|---:|---:|---:|---:|---:|
| Mobile | 98 | 100 | 1.298 s | 0.00109 | 145.5 ms |
| Desktop | 100 | 100 | 0.319 s | 0.00043 | 0 ms |

Mobile scores were 99, 88, 97, 98 and 99. The second run recorded 469 ms of total blocking time. Lighthouse attributed long tasks to the document and a JavaScript bundle. All desktop runs scored 100. Field performance, physical device behaviour and a manual accessibility audit remain unmeasured.

A 10-second desktop Chrome scroll from top to bottom and back sampled 137.5 requestAnimationFrame callbacks per second with a 7.2 ms 95th percentile interval. The observer recorded no long tasks during this warmed scroll. This measures frame scheduling on Intel UHD Graphics with Direct3D 11. GPU utilisation and actual display frame delivery were not measured. One click from the campaign to the lookbook took 209 ms including automation overhead. The orbit stopped off screen. Rapid look changes preserved all four fit heights. The last layout adjustment was confined to tablets.

The production build, lint, type checks, contrast script, Chrome and Edge shopping checks and the visual matrix passed. Keyboard divider movement, dragging, price and colour filtering, reset, image zoom, touch quick-add, wishlist, variant persistence and quantity changes were exercised. The [tablet comparison](screens/refine/after/looks-768.png) shows the corrected title spacing.

The local Firebase Hosting emulator served all 32 pages, returned 404 for an unknown path, honoured immutable caching for a static bundle and passed a browser journey from the shop through the Pixel lookbook to a product. No live deployment was performed.

```powershell
npm.cmd install --prefix .qa/hosting --ignore-scripts --no-save firebase-tools@16.0.1
node .qa/hosting/node_modules/firebase-tools/lib/bin/firebase.js emulators:exec --only hosting --project demo-static "node scripts/check-hosting.mjs"
```

## Release boundaries

This is a portfolio storefront. Confirm product photography, variant-level inventory, measurements, pricing, care instructions, policies, fulfilment, contact details and domain before commercial launch. See README for build-time public settings. The bag and wishlist are local. Online payment, checkout, authentication, order handling and newsletter delivery require live services. No new claims about stockists, shipping or business operations were added.
