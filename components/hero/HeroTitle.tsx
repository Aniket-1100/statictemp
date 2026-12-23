/**
 * The <h1>: "SIGNAL" (outlined, thin, behind the model) + "LOST" (solid,
 * black weight, in front of the legs). Both words are real text; the word
 * spans are positioned/stacked independently inside the frame.
 *
 * SIGNAL is drawn as SVG text — one <text> per letter — so each outline can
 * draw itself on with stroke-dashoffset. Letter x-offsets are the font's own
 * advance widths (Big Shoulders Display @ wght 160, 2000 upm), measured with
 * fontTools, so the layout is exact without JavaScript.
 */

const UPM = 2000;
const CAP = 1600;
const TRACK = 70;
const SIGNAL_ADV: [string, number][] = [
  ["S", 537],
  ["I", 289],
  ["G", 566],
  ["N", 671],
  ["A", 548],
  ["L", 468],
];

const SIGNAL_LETTERS = SIGNAL_ADV.reduce<{ ch: string; x: number }[]>((acc, [ch], i) => {
  const x = i === 0 ? 0 : acc[i - 1].x + SIGNAL_ADV[i - 1][1] + TRACK;
  acc.push({ ch, x });
  return acc;
}, []);
const SIGNAL_W = SIGNAL_LETTERS[5].x + SIGNAL_ADV[5][1];
const PAD = 24; // room for the stroke at the edges

export const SIGNAL_VIEWBOX = `${-PAD} ${-PAD} ${SIGNAL_W + PAD * 2} ${CAP + PAD * 2}`;
export const SIGNAL_ASPECT = (SIGNAL_W + PAD * 2) / (CAP + PAD * 2);

export function HeroTitle() {
  return (
    <h1 className="hero-title" id="hero-title">
      <span className="word word--signal" data-word="signal">
        <span className="word__drift" data-drift="signal">
          <span className="word__parallax" data-parallax="signal">
            <span className="sr-only">Signal </span>
            <svg
              className="signal-svg"
              viewBox={SIGNAL_VIEWBOX}
              aria-hidden="true"
              focusable="false"
              style={{ aspectRatio: SIGNAL_ASPECT }}
              data-reveal
            >
              {SIGNAL_LETTERS.map(({ ch, x }) => (
                <text
                  key={ch + x}
                  x={x}
                  y={CAP}
                  fontSize={UPM}
                  className="signal-letter"
                  data-signal-letter
                >
                  {ch}
                </text>
              ))}
            </svg>
          </span>
        </span>
      </span>
      <span className="word word--lost" data-word="lost">
        <span className="word__drift" data-drift="lost">
          <span className="word__parallax" data-parallax="lost">
            <span className="sr-only">Lost</span>
            <span className="lost-text" data-lost data-reveal aria-hidden="true">
              {"Lost".split("").map(ch => (
                <span className="lost-mask" key={ch}><span className="lost-char">{ch}</span></span>
              ))}
            </span>
          </span>
        </span>
      </span>
    </h1>
  );
}
