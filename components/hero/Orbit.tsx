/**
 * The orbit: an ellipse around the model at hip height, split into a back
 * half (rendered behind the model) and a front half (in front). The dot is an
 * HTML element in each half; JS shows whichever matches its position on the
 * ellipse, so it really passes behind and in front of the model.
 */

export const ORBIT = { w: 1000, h: 260, cx: 500, cy: 130, rx: 490, ry: 110 } as const;

/** Resting angle (radians) for no-JS / reduced motion: front, lower right. */
export const ORBIT_REST = (20 * Math.PI) / 180;

export function orbitPoint(theta: number) {
  return {
    x: ORBIT.cx + ORBIT.rx * Math.cos(theta),
    y: ORBIT.cy + ORBIT.ry * Math.sin(theta),
  };
}

const { cx, cy, rx, ry } = ORBIT;
const BACK = `M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`;
const FRONT = `M ${cx + rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx - rx} ${cy}`;

export function Orbit({ half }: { half: "back" | "front" }) {
  const rest = orbitPoint(ORBIT_REST);
  const restVisible = half === "front"; // sin(rest) > 0 → front
  return (
    <div className={`orbit orbit--${half}`} data-orbit={half} aria-hidden="true">
      <div className="orbit__parallax" data-parallax={`orbit-${half}`}>
        <svg className="orbit__svg" viewBox={`0 0 ${ORBIT.w} ${ORBIT.h}`} focusable="false">
          <path d={half === "back" ? BACK : FRONT} pathLength={1} className="orbit__path" data-orbit-path data-reveal />
        </svg>
        <span
          className="orbit__dot"
          data-orbit-dot={half}
          data-reveal
          style={{
            left: `${(rest.x / ORBIT.w) * 100}%`,
            top: `${(rest.y / ORBIT.h) * 100}%`,
            opacity: restVisible ? 1 : 0,
          }}
        />
      </div>
    </div>
  );
}
