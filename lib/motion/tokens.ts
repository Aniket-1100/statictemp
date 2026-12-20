/** Motion tokens — mirror of styles/tokens.css and docs/TIMING.md. Seconds. */

export const EASE = {
  out: [0.22, 1, 0.36, 1],
  inout: [0.76, 0, 0.24, 1],
  expo: [0.16, 1, 0.3, 1],
} as const;

export const DUR = {
  hover: 0.2,
  button: 0.28,
  image: 0.4,
  drawer: 0.45,
  menu: 0.35,
  section: 0.7,
  cinematic: 1,
  colour: 0.6,
} as const;

export const STAGGER = {
  tight: 0.04,
  base: 0.06,
  chars: 0.05,
} as const;

/** One orbit revolution, seconds */
export const ORBIT_PERIOD = 14;

/** Motion for React transition presets (never on GSAP-controlled elements) */
export const SPRING_TICK = { type: "spring", stiffness: 520, damping: 26, mass: 0.6 } as const;
export const MOTION_OUT = { duration: DUR.hover, ease: EASE.out } as const;
