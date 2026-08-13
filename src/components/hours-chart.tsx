import { DISPLAY_CATEGORY_LABELS, TIER_HOURS, type FsiTier } from '@/lib/fsi';

/**
 * FSI class hours, every modelled language, as horizontal bars.
 *
 * The story this exists to tell: difficulty is not a gradient. It is four
 * plateaus, and the top one is double the one below it. A table states that;
 * a chart makes it impossible to miss, because every bar inside a band is
 * exactly the same length and the jump to super-hard is twice everything.
 *
 * Design decisions, in the order they were made:
 *
 * FORM — compare magnitude across many long-named categories, so horizontal
 * bars. The page keeps its table as well; past about seven classes a chart
 * wants a table beside it, not instead of it.
 *
 * COLOUR — one hue, every bar identical. Language names are nominal: their
 * order carries no meaning, so colouring them by value would spend the
 * identity channel re-encoding what bar length already shows. The bands are
 * ordinal and could take a ramp, but band is derived from hours, so that is
 * the same re-encoding wearing a hat. Bands are labelled instead — a name is
 * something colour cannot carry anyway.
 *
 * NO JAVASCRIPT — content pages on this site ship none. Per-bar `<title>`
 * gives native browser tooltips for free, and the full table below is the
 * complete accessible alternative.
 *
 * `currentColor` throughout, so the chart follows the theme toggle rather
 * than needing a second palette for dark mode.
 */

export type HoursChartRow = {
  code: string;
  name: string;
  hours: number;
  tier: FsiTier;
  harder: boolean;
  scenario: string | null;
};

/** Bar thickness. The spec caps bars at 24px; long lists read better thinner. */
const BAR = 14;
/** Surface gap between adjacent bars — the white doing the separating. */
const GAP = 6;
const ROW = BAR + GAP;

const LABEL_W = 132;
// Wide enough for the longest value plus its 8px offset. At 46 the "2,200"
// labels on the super-hard bars ran off the right edge of the viewBox.
const VALUE_W = 60;
const PLOT_W = 320;
const PAD_TOP = 28;
const PAD_BOTTOM = 12;

const TIER_ORDER: FsiTier[] = ['similar', 'moderate', 'hard', 'super-hard'];
const TIER_LABEL: Record<FsiTier, string> = {
  similar: 'Similar to English',
  moderate: 'Moderate',
  hard: 'Hard',
  'super-hard': 'Super-hard',
};

export function HoursChart({
  rows,
  max = TIER_HOURS['super-hard'],
}: {
  rows: HoursChartRow[];
  max?: number;
}) {
  // Grouped by band, easiest first — the chart reads as a ramp with four
  // steps rather than a wall.
  const groups = TIER_ORDER.map((tier) => ({
    tier,
    rows: rows
      .filter((r) => r.tier === tier)
      .sort((a, b) => a.hours - b.hours || a.name.localeCompare(b.name)),
  })).filter((g) => g.rows.length > 0);

  const HEADER = 26;
  const height =
    PAD_TOP +
    PAD_BOTTOM +
    groups.reduce((h, g) => h + HEADER + g.rows.length * ROW, 0);
  const width = LABEL_W + PLOT_W + VALUE_W;

  const x = (hours: number) => (hours / max) * PLOT_W;

  let y = PAD_TOP;

  return (
    <figure className="my-8">
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="img"
          aria-labelledby="hours-chart-title hours-chart-desc"
          className="h-auto w-full max-w-full text-foreground"
        >
          <title id="hours-chart-title">
            FSI class hours to professional proficiency, by language
          </title>
          <desc id="hours-chart-desc">
            Horizontal bar chart of every language we model, grouped into the
            four FSI difficulty bands. Hours are identical within a band, so
            the chart shows four plateaus at 600 to 750, 900, 1,100 and 2,200
            hours. The same figures appear in the table below.
          </desc>

          {/* Reference lines at each band's hour value — hairline, recessive,
              and the only gridlines the chart needs. */}
          {[...new Set(TIER_ORDER.map((t) => TIER_HOURS[t]))].map((h) => (
            <g key={h}>
              <line
                x1={LABEL_W + x(h)}
                x2={LABEL_W + x(h)}
                y1={PAD_TOP - 14}
                y2={height - PAD_BOTTOM}
                stroke="currentColor"
                strokeWidth={1}
                opacity={0.12}
              />
              <text
                x={LABEL_W + x(h)}
                y={PAD_TOP - 18}
                textAnchor="middle"
                fontSize={10}
                fill="currentColor"
                opacity={0.45}
              >
                {h.toLocaleString()}
              </text>
            </g>
          ))}

          {groups.map((group) => {
            const labels = DISPLAY_CATEGORY_LABELS[group.tier];
            const headerY = y + 14;
            y += HEADER;
            const bars = group.rows.map((r) => {
              const barY = y;
              y += ROW;
              return (
                <g key={r.code}>
                  <title>
                    {r.name}: {r.hours.toLocaleString()} FSI class hours
                    {r.harder ? ' (flagged harder than others in its band)' : ''}
                  </title>
                  <text
                    x={LABEL_W - 10}
                    y={barY + BAR - 3}
                    textAnchor="end"
                    fontSize={11}
                    fill="currentColor"
                    opacity={r.scenario ? 0.95 : 0.6}
                  >
                    {r.name}
                  </text>
                  {/* 4px rounded data-end, square at the baseline. */}
                  <path
                    d={roundedRightBar(LABEL_W, barY, x(r.hours), BAR, 4)}
                    fill="currentColor"
                    opacity={r.scenario ? 0.9 : 0.55}
                  />
                  <text
                    x={LABEL_W + x(r.hours) + 8}
                    y={barY + BAR - 3}
                    fontSize={10}
                    fill="currentColor"
                    opacity={0.5}
                  >
                    {r.hours.toLocaleString()}
                  </text>
                </g>
              );
            });
            return (
              <g key={group.tier}>
                <text
                  x={0}
                  y={headerY}
                  fontSize={11}
                  fontWeight={600}
                  fill="currentColor"
                  opacity={0.85}
                >
                  {TIER_LABEL[group.tier]}
                </text>
                <text
                  x={LABEL_W}
                  y={headerY}
                  fontSize={10}
                  fill="currentColor"
                  opacity={0.4}
                >
                  {labels.fourTier}
                  {labels.fourTier !== labels.fiveTier
                    ? ` / ${labels.fiveTier}`
                    : ''}
                </text>
                {bars}
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="mt-3 text-sm text-muted-foreground">
        Class hours to reach ILR Speaking-3 / Reading-3, as published by the
        Foreign Service Institute. Darker bars have a full write-up; the rest
        are in the calculator. Note the shape: difficulty is not a gradient but
        four plateaus, and the top one is double the one below it.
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
  const radius = Math.min(r, w, h / 2);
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
