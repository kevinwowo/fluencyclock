import type { CefrLevel } from '@/lib/fsi';

/**
 * The same language, the same target, by study method.
 *
 * This is the most important chart on the site, because it carries the claim
 * the whole model exists to make: **how you study moves the number further
 * than which language you picked.** Spanish by app takes longer than Japanese
 * by immersion is not quite true, but the gap between the fastest and slowest
 * method inside one language is 3-4x — larger than the gap between two
 * neighbouring FSI bands.
 *
 * And one bar does not reach the target at all. That is the single most
 * useful thing this site says, and a table row saying "reach=false" buries
 * it. Here it is a bar that stops, hatched, labelled.
 *
 * Design:
 *
 * COLOUR — one hue, as everywhere. Methods are nominal; colouring them by
 * their hour count would re-encode the bar length.
 *
 * THE UNREACHABLE BAR — not signalled by colour. It carries a diagonal hatch
 * *and* an explicit label, so the meaning survives greyscale, print,
 * forced-colors, and every kind of colour vision. Colour-alone would be the
 * one place on this chart where it actually mattered.
 */

export type MethodChartRow = {
  method: string;
  label: string;
  hours: number;
  /** False when this method cannot reach the target at any hour count. */
  reachable: boolean;
  /** Highest level the method can produce on its own. */
  ceiling: CefrLevel;
};

const BAR = 18;
const GAP = 12;
const ROW = BAR + GAP;
// Measured, not guessed: the widest label ("Structured self-study course")
// renders at 163px and the widest value ("never reaches B2") at 93px. At
// LABEL_W 150 the two longest method names ran off the left edge.
const LABEL_W = 183;
const PLOT_W = 230;
const VALUE_W = 105;
const PAD_TOP = 10;
const PAD_BOTTOM = 8;

export function MethodChart({
  rows,
  languageName,
  target,
}: {
  rows: MethodChartRow[];
  languageName: string;
  target: CefrLevel;
}) {
  const sorted = [...rows].sort((a, b) => a.hours - b.hours);
  const max = Math.max(...sorted.map((r) => r.hours));
  const width = LABEL_W + PLOT_W + VALUE_W;
  const height = PAD_TOP + PAD_BOTTOM + sorted.length * ROW;
  const x = (hours: number) => (hours / max) * PLOT_W;

  const fastest = sorted[0];
  const slowestReachable = [...sorted].reverse().find((r) => r.reachable);
  const ratio =
    slowestReachable && fastest
      ? Math.round((slowestReachable.hours / fastest.hours) * 10) / 10
      : null;

  return (
    <figure className="my-8">
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="img"
          aria-labelledby="method-chart-title method-chart-desc"
          className="h-auto w-full max-w-full text-foreground"
        >
          <title id="method-chart-title">
            Hours to {target} in {languageName}, by study method
          </title>
          <desc id="method-chart-desc">
            Horizontal bar chart comparing this model's estimates for study
            methods at the same language and target. Methods above their
            assumed model ceiling are hatched and labelled. The figures also
            appear in the table on this page.
          </desc>

          <defs>
            {/* Hatch marks the bars that never arrive. Pattern rather than a
                second colour, so it survives greyscale and forced-colors. */}
            <pattern
              id="method-hatch"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="6" height="6" fill="currentColor" opacity={0.14} />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                stroke="currentColor"
                strokeWidth="2.5"
                opacity={0.5}
              />
            </pattern>
          </defs>

          {sorted.map((r, i) => {
            const y = PAD_TOP + i * ROW;
            const w = x(r.hours);
            return (
              <g key={r.method}>
                <title>
                  {r.label}: {r.hours.toLocaleString()} hours
                  {r.reachable
                    ? ''
                    : ` — model caps this method around ${r.ceiling}`}
                </title>
                <text
                  x={LABEL_W - 10}
                  y={y + BAR - 4}
                  textAnchor="end"
                  fontSize={12}
                  fill="currentColor"
                  opacity={0.9}
                >
                  {r.label}
                </text>
                <path
                  d={roundedRightBar(LABEL_W, y, w, BAR, 4)}
                  fill={r.reachable ? 'currentColor' : 'url(#method-hatch)'}
                  opacity={r.reachable ? 0.88 : 1}
                />
                <text
                  x={LABEL_W + w + 8}
                  y={y + BAR - 4}
                  fontSize={11}
                  fill="currentColor"
                  opacity={r.reachable ? 0.55 : 0.9}
                  fontWeight={r.reachable ? 400 : 600}
                >
                  {r.reachable
                    ? `${r.hours.toLocaleString()} h`
                    : `model caps below ${target}`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="mt-3 text-sm text-muted-foreground">
        Modelled hours to {target} in {languageName}, holding everything else equal.
        {ratio && ratio > 1
          ? ` The slowest method that gets there takes ${ratio}× the fastest — a wider gap than the one between neighbouring FSI difficulty bands.`
          : ''}{' '}
        A hatched bar crosses this planning model&rsquo;s assumed method ceiling;
        it is not proof of a universal limit.
      </figcaption>
    </figure>
  );
}

/** Bar path: square at the baseline, 4px rounded at the data end. */
function roundedRightBar(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string {
  const radius = Math.min(r, Math.max(w, 1), h / 2);
  return [
    `M ${x} ${y}`,
    `H ${x + w - radius}`,
    `A ${radius} ${radius} 0 0 1 ${x + w} ${y + radius}`,
    `V ${y + h - radius}`,
    `A ${radius} ${radius} 0 0 1 ${x + w - radius} ${y + h}`,
    `H ${x}`,
    'Z',
  ].join(' ');
}
