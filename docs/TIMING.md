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

## Break the Signal / v1.1 candidate

The native dialog opens only on a first eligible homepage document. Its opening paint starts a common 3.8-second CSS timeline. Cue offsets below are measured from that paint. The campaign renders underneath immediately and the orbit ticker waits for dismissal. An early exit bypasses the remaining cues.

| Time | Scene | Direction |
|---|---|---|
| 0.00 to 0.60 s | Signal detected | A horizontal trace cuts across the black leader. The stripe emblem snaps into view and locks at the bottom. |
| 0.60 to 1.50 s | Break the Signal | A left mask, a circled stamp and a rising baseline build the headline. Portrait screens give the middle word its own row. |
| 1.50 to 2.60 s | Garment transmission | Noise leads, then Pixel cuts in at 2.01 s. The cutouts, detail crops and background lettering move on separate planes. |
| 2.60 to 3.30 s | STATIC impact | The garment frames fold into the wordmark. A brief displaced red print resolves into a brush underline. |
| 3.30 to 3.80 s | Enter STATIC | An advancing campaign colour and a following mask expose the finished hero from below. |

The last mask releases the dialog on animation end. A 4-second fallback, native Escape, Skip intro, history changes, backgrounding and a change to reduced motion also close it. With no JavaScript the dialog stays closed. Motion and portrait changes use CSS. No video or audio file loads during playback.

The optional poster proof draws in 450 ms on pointer hover or keyboard focus. The contact strip alternates its entry by 60 ms. One reversible scan crosses the oversized footer letters between 10% and 100% entry in browsers with view timelines.

## Returning-visit hero and campaign controls

| Moment | Duration | Ease | Stagger |
|---|---|---|---|
| Model rise 40px + unblur 6px→0 | 800ms | ease-expo | — |
| "SIGNAL" stroke draw | 1100ms | ease-inout | 60ms per letter |
| "LOST" chars rise from mask | 700ms | ease-expo | 50ms |
| Orbit ellipse draw | 600ms | ease-inout | — |
| Orbit dot loop | 14s per revolution | linear | — |
| Copy fade-up | 500ms | ease-out | 60ms |
| Metadata type-on | 20ms per character | steps | — |
| Switcher / purchase row slide-in | 500ms | ease-out | 40ms |
| Desktop inline menu links | 350ms | ease-out | 40ms |
| Nav label vertical swap | 200ms | ease-out | — |
| Look switch (total) | ~700ms | — | — |
| ↳ colour fields | 600ms | ease-inout | — |
| ↳ model wipe (clip-path) | 700ms | ease-inout | — |
| ↳ price count | 300ms | ease-out | — |


## Signal Lost campaign and shopping motion

| Interaction | Duration | Behaviour |
|---|---|---|
| Hero changes | 700 ms | Noise rises, Pixel enters sideways in nine steps, Static opens from the centre and Signal descends. Only animation properties are cleared on interruption. |
| Exposure divider | Direct | The native range supports keyboard, drag and touch. Its percentage drives the mask and both subjects' horizontal positions. |
| Exposure change | 520 ms | Wait for the next cutout to load, then reveal the selected frame from the left. |
| Exposure scroll | View timeline | The lettering rotates, the figure leans and the close crop travels in the opposite direction. Browsers without view timelines keep the composition still. |
| Portrait strip | 400 ms | Scale and tilt on focus or hover. Alternate frames lift on scroll. |
| Product image | 450 ms | Reveal the next photograph from the right. Zoom follows the mouse or stays centred on touch. |
| Bag line and quantity | 420 / 350 ms | Slide in the receipt line and stamp the updated quantity. |

Reduced motion leaves the divider, image selection, zoom and shopping controls usable. The looping orbit pauses off screen. CSS timelines respond to scroll position without document-level scroll listeners.
