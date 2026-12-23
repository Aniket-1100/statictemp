# STATIC / Signal Lost

## Current portfolio export

Run `npm run check` with Node 24. Netlify uses `npm run build` and publishes `out/` as configured in [netlify.toml](../netlify.toml). See the [README](../README.md) for environment variables and remaining commercial integrations. Version metadata stays at 1.0.0. The older candidate and baseline reports below describe historical builds.

### Homepage playback

Each newly parsed homepage document arms the film once in `app/layout.tsx`. `BrandIntro.tsx` consumes the marker before opening the dialog. Reloads, hard refreshes, new tabs and direct URL revisits replay it. Dismissal ends with the document. Client navigation, restored live documents, campaign changes and component remounts leave the marker consumed. Reduced motion still bypasses the film. No browser storage is involved in this decision.

The [playback sweep](replay-playback.json) measured 4.9 seconds of animation on all 12 sizes. The fallback now resets at the CSS start. A simulated 1.6 s main-thread stall before the first frame previously cut off the wipe. The same test now reaches the end. Chrome headless tests covered cache-bypassing reload, tab closure and reopening, direct entry, skip, internal return and preserved bag and wishlist data. Three bag-to-home cycles after each of Skip and completion left no active film or retained original dialog in a Chrome garbage collection check.

[Paired Lighthouse runs](replay-lighthouse.json) verified one start on each of 20 loads. Median performance was 99 and 96 on first and repeat mobile visits and 100 on both desktop paths. Accessibility scored 100 throughout. With the film now playing on repeat loads, mobile repeat LCP rose from 0.91 to 1.28 s and desktop repeat LCP rose from 0.26 to 0.31 s. These local tests used browser emulation.

### What changed

- `components/intro/BrandIntro.tsx`, `styles/ident.css` and [TIMING.md](TIMING.md) cover the new 4.9 s sequence. The old visibility listener dismissed the dialog and consumed the visit. The new listener pauses the composition and watchdog together. A fresh hidden document waits for visibility. Skip, Escape and the timer work before React hydrates.
- At 1920 px a lazy Pixel crop delayed readiness until its own scene, even after the full figure decoded. Both film copies now load eagerly only on an eligible opening. The initial emblem bounds the wait for decoded artwork and fonts. Pending or failed assets cannot trap the visitor.
- `components/hero/Hero.tsx`, `HeroTitle.tsx`, `styles/globals.css` and `lib/motion/lazy.ts` replace runtime splitting of LOST with four fixed masks, remove the full model blur and scope asynchronous motion to the component. Hero motion responds to preference changes. The below-fold chunks can download before the visitor scrolls. Trigger creation waits until needed.
- `styles/campaign.css` moves the footer scan with a transform. `styles/closing.css` expands two narrow footer links. Header and MobileMenu stabilize focus callbacks. ProductCard and SizeSheet cancel obsolete feedback timers. The two stores under `lib/store/` share one cross-tab listener per store and handle cleared or stale saved data.
- `app/layout.tsx`, `lib/config.ts`, `next.config.ts` and `netlify.toml` cover build settings and origin selection. No fixed hosting domain is emitted on unconfigured builds. Licence notices remain in the public export.

### Review the work

Watch the [desktop](screens/refined/desktop.mp4) or [mobile](screens/refined/mobile.mp4) Chrome capture. Each silent recording includes the first second of the hero at 30 fps. Inspect the timed [desktop](screens/refined/proof-1280.png), [mobile](screens/refined/proof-390.png) and [landscape](screens/refined/proof-844.png) sheets, [all routes](screens/refine/refined/pages.png) and [campaign variants](screens/refine/refined/looks-320.png). Timed stills seek the CSS clock. Live timing comes from [playback](refined-playback.json) and the [scroll profile](refined-profile.json).

### Previous verification before the playback change

Chrome exercised all 32 routes at widths 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 and 1920 plus landscape 844 by 390. The sweep checked document overflow, all four homepage looks and every route with every campaign query at 1024. Separate tests covered touch navigation, keyboard focus, Escape, Skip, visibility changes, rotation, refresh, history, reduced motion, disabled scripts, a cancelled clock, an unavailable image, storage failures, quick add, search, filtering, zoom, wishlist, bag variants, quantity persistence and the lookbook divider. The footer target sweep passed after expanding two narrow links.

All 12 clocks reported 4.90 s. Wall time ranged from 4.903 to 5.514 s including readiness and scheduling. Browser callbacks ranged from 73 to 117 per second. These counts do not measure delivered frames on physical screens. During a concurrent scroll profile Chrome averaged 113.8 callbacks/s with one 54 ms long task ([sample](refined-profile-concurrent.json)).

In isolation the ten-second scroll test averaged 132.9 callbacks/s, a 13.9 ms 95th-percentile frame interval and zero observed long tasks. The lookbook transition took 200 ms. Chrome Event Timing samples for the emulated touch campaign switches and menu reached 168 ms.

Chrome 159 ran the development smoke test and production suite. Edge 159 also passed the store suite. Firefox 162, WebKit 27.2, Chrome and Edge passed the continuity check covering visibility simulation, rotation, both garment cues, session replay suppression, sorting, product refresh, gallery selection and local bag. Chrome stress settings used 4x CPU slowdown, 120 ms latency, 300 kB/s download and a synthetic 5.2 s hidden interval. Firefox used a narrow touch viewport. WebKit and Chromium used mobile emulation. Real OS suspension, branded Safari, iOS and Android hardware were unavailable.

The Firebase emulator served 32 routes and a real 404. All 416 audited file responses matched disk, with 1,749 link instances and eight font faces checked. The local static export has route-specific relative canonicals without a configured origin. Source import case and Linux native dependencies were checked locally. The Docker engine was unavailable and no Netlify build or deployment was run. A fresh CI checkout needs the temporary photo CDN. See [commercial prerequisites](../README.md#what-isnt-functional-yet). The local bag offers a text download and explicitly identifies online checkout as unavailable.

### Previous Lighthouse medians

Each category has five runs using Lighthouse 13.9.1 against the local compressed export. Each new tab played the film before its same-tab repeat. The runner asserts the playback state. See the [previous measurements](intro-lighthouse.json), [intermediate build](refined-control.json) and [final results](refined-lighthouse.json).

| Visit | Performance before / after | Accessibility | LCP before / after | Final CLS | Final TBT |
|---|---|---|---|---|---|
| Mobile first | 97 / 97 | 100 | 1.38 / 1.39 s | 0.0043 | 180 ms |
| Mobile repeat | 92 / 92 | 100 | 1.06 / 0.91 s | 0 | 349 ms |
| Desktop first | 100 / 100 | 100 | 0.35 / 0.34 s | 0.0022 | 14 ms |
| Desktop repeat | 100 / 100 | 100 | 0.27 / 0.26 s | 0 | 0 ms |

Repeat mobile performance ranged from 90 to 96 and missed the 95 median goal. The repeat hero has more layout and rendering work than the film. Median style/layout time was 1,243 vs 1,052 ms and rendering was 434 vs 231 ms. Script evaluation was lower on repeats. The earlier repeat TBT was 358 ms. One mobile first run measured 2.97 s LCP. The remaining four were under 1.40 s. These local measurements cannot establish field INP.

### Reproduce locally

Run browser checks individually for timing comparisons. The QA dependencies stay outside the application. Chrome, Edge and FFmpeg use locally installed executables. For Firefox and WebKit install the matching Playwright browsers first. The hosting emulator is optional.

```sh
npm run check
node scripts/contrast.mjs
npm run test:store
node scripts/visual.mjs 4767 refined
node scripts/intro-check.mjs 4771
node scripts/document-replay.mjs 4819
node scripts/intro-frames.mjs 4765
node scripts/intro-record.mjs 4773
node scripts/profile.mjs 4772
node scripts/resilience.mjs 4770
node scripts/continuity.mjs 4763
node scripts/continuity.mjs 4762 msedge
npx playwright install firefox webkit
node scripts/continuity.mjs 4781 firefox
node scripts/continuity.mjs 4782 webkit
npm install --prefix .qa/bench --no-save lighthouse@13.9.1
node scripts/intro-benchmark.mjs 4722 5
```

For development set `TEST_URL` to the running local dev origin when running the continuity check. For the keyboard and touch sweep, start `node scripts/serve.mjs 4173` then run `node scripts/screens.mjs http://localhost:4173` in another terminal. Limit playback benchmarks to an idle machine. Both fresh and repeat homepage loads must start exactly one film. The runner records these checks separately from the historical measurements.

## Historical Break the Signal / v1.1 candidate

Pending visual approval. The package and lockfile stay at 1.0.0. The measurements below refer to the previous 3.8 s candidate. No production deployment, push or commit was made. The previous export is available locally under `.qa/v1-baseline/out/`.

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

No new application dependency. The single CSS timeline can run while React loads. Native dialog focus isolation and Skip work without waiting for hydration. The original GSAP code still drives the shop and hero. No extra font, WebGL scene, audio, third-party script or video request. Select the look with `/?look=signal`, for example. For the current playback rules see Homepage playback above.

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
