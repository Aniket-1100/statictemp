/**
 * STATIC mark — an "S" built from three parallel rounded stripes, like
 * signal lines bending through a switch. Original drawing (not the
 * reference template's mark). Stroke-based so the loader can draw it on.
 *
 * Geometry: two stacked half-turns. Stripe i has radius r = R + (1 - i)·G on
 * the left turn and R + (i - 1)·G on the right turn, so the three lines stay
 * perfectly parallel through the whole S.
 */
const R = 10;
const G = 6;
const LX = 18;
const RX = 46;
const CY1 = 20;
const CY2 = CY1 + 2 * R;

const STRIPES = [0, 1, 2].map((i) => {
  const rl = R + (1 - i) * G;
  const rr = R + (i - 1) * G;
  const top = CY1 - rl;
  const mid = CY1 + rl;
  const bottom = CY2 + rr;
  const end = 62 - i * 3; // slight diagonal cut on the top-right ends
  const start = 2 + (2 - i) * 3; // and the bottom-left ends
  return `M ${end} ${top} H ${LX} A ${rl} ${rl} 0 0 0 ${LX} ${mid} H ${RX} A ${rr} ${rr} 0 0 1 ${RX} ${bottom} H ${start}`;
});

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 60" fill="none" aria-hidden="true" focusable="false">
      {STRIPES.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          data-stripe={i}
          stroke="currentColor"
          strokeWidth={3.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
