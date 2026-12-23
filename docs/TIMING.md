# Motion Timing and Easing

Source: BRIEF.md §5.10 ("Motion Timing and Easing"). Every animation in the project uses these ranges and curves. Tokens live in `styles/tokens.css` (CSS) and `lib/motion/tokens.ts` (GSAP).

## Durations

| Category | Range | Token (CSS / GSAP) | Default |
|---|---|---|---|
| Small hover interactions | 120–250ms | `--dur-hover` / `DUR.hover` | 200ms |
| Button and link transitions | 180–350ms | `--dur-button` / `DUR.button` | 280ms |
| Product image transitions | 300–500ms | `--dur-image` / `DUR.image` | 400ms |
| Drawers and menus | 350–600ms | `--dur-drawer` / `DUR.drawer` | 450ms |
| Section reveals | 500–900ms | `--dur-section` / `DUR.section` | 700ms |
| Major cinematic sequences | ~800–1500ms, only when justified | `--dur-cinematic` / `DUR.cinematic` | 1000ms |
| Stagger between elements | ~40–100ms | `--stagger` / `STAGGER` | 60ms |

## Easing curves

| Name | Curve | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entrances, menus, hovers: fast start, soft landing |
| `--ease-inout` | `cubic-bezier(0.76, 0, 0.24, 1)` | Masks, wipes, colour-field changes: things that travel |
| `--ease-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Hero / cinematic reveals: long, confident settle |

Springs: only selectively, for interactions that benefit from physical movement (Motion for React, never on an element GSAP controls).

## Rules

- Don't apply the same preset to every component.
- Animate `transform` and `opacity` (plus `clip-path` / `stroke-dashoffset` for masks and line draws).
- Every sequence has a reduced-motion alternative where content is visible immediately.
- Never block access to content while a sequence plays; scroll animations must work forwards and backwards.

## Break the Signal

One CSS clock drives the native dialog. Times below count active playback from the first paint. A fresh homepage opens it before hydration. The real hero renders underneath, with the orbit waiting for dismissal. Every new homepage document plays the film, including reloads and direct URLs with a campaign or fragment. The document consumes its opening marker once. Client-side returns, component remounts and restores from the browser's back-forward cache do not rearm it.

| Cue | Previous | Current | Choreography |
|---|---|---|---|
| Trace and emblem | 0 to 0.63 s | 0 to 0.76 s | Hold the enlarged mark until the typography starts. |
| BREAK / THE / SIGNAL | 0.56 / 0.73 / 0.87 s | 0.69 / 0.88 / 1.06 s | Lettering settles at 1.41 s. The exit starts at 1.84 s. |
| Noise / Pixel | 1.49 / 2.01 s | 1.94 / 2.68 s | A 210 ms aperture opens on each outfit. Detail prints and arrows follow the figures. |
| Fold and impact | 2.49 / 2.58 s | 3.33 / 3.46 s | The fold overlaps the wordmark. The underline resolves at 4.10 s. |
| Colour wipe and release | 3.30 to 3.80 s | 4.29 to 4.90 s | The campaign colour leads the final mask. |

At 560 ms the emblem can hold while the browser decodes the two garments, selected hero and fonts. The readiness deadline is 2.2 s from opening. The 5.8 s startup watchdog resets at the CSS film start, so a slow first paint does not consume the playback allowance. Hidden documents pause the composition and watchdog together. Returning resumes the same shot. A coarse pointer keeps the grain and scratches stationary. Landscape margins account for safe areas.

Skip, Escape, a reduced-motion change, page exit and history navigation close the film. Reduced motion or unavailable native modal support bypass it. Dismissal lasts only for the current document. Playback neither reads nor writes browser storage. With JavaScript off the dialog stays closed. No recording ships with the storefront.

The optional poster proof draws in 450 ms on pointer hover or keyboard focus. The contact strip alternates its entry by 60 ms. One reversible scan crosses the oversized footer letters between 10% and 100% entry in browsers with view timelines.

## Client-side hero entrance and campaign controls

| Moment | Duration | Ease | Stagger |
|---|---|---|---|
| Model rise 34px | 880ms | ease-expo | — |
| "SIGNAL" stroke draw | 1100ms | ease-inout | 60ms per letter |
| "LOST" chars rise from mask | 700ms | ease-expo | 50ms |
| Orbit ellipse draw | 600ms | ease-inout | — |
| Orbit dot loop | 14s per revolution | linear | — |
| Copy masked rise | 600ms | ease-expo | 60ms |
| Metadata type-on | 20ms per character | steps | — |
| Switcher / purchase row slide-in | 550ms | ease-out | 40ms |
| Desktop inline menu links | 350ms | ease-out | 40ms |
| Nav label vertical swap | 200ms | ease-out | — |
| Look switch (total) | ~780ms | — | — |
| ↳ colour fields | 600ms | ease-inout | — |
| ↳ model wipe (clip-path) | 780ms | ease-inout | — |
| ↳ price count | 300ms | ease-out | — |


## Signal Lost campaign and shopping motion

| Interaction | Duration | Behaviour |
|---|---|---|
| Hero changes | 780 ms | Noise rises, Pixel enters sideways in nine steps, Static opens from the centre and Signal descends. Only animation properties are cleared on interruption. |
| Exposure divider | Direct | The native range supports keyboard, drag and touch. Its percentage drives the mask and both subjects' horizontal positions. |
| Exposure change | 520 ms | Wait for the next cutout to load, then reveal the selected frame from the left. |
| Exposure scroll | View timeline | The lettering rotates, the figure leans and the close crop travels in the opposite direction. Browsers without view timelines keep the composition still. |
| Portrait strip | 400 ms | Scale and tilt on focus or hover. Alternate frames lift on scroll. |
| Product image | 450 ms | Reveal the next photograph from the right. Zoom follows the mouse or stays centred on touch. |
| Bag line and quantity | 420 / 350 ms | Slide in the receipt line and stamp the updated quantity. |

Reduced motion leaves the divider, image selection, zoom and shopping controls usable. The looping orbit pauses off screen. CSS timelines follow the viewport. Nearby GSAP sections below the fold prepare their code early and mount their triggers on the first scroll.
