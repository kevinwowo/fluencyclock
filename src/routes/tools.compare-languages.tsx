import { createFileRoute } from '@tanstack/react-router';

import {
  Answer,
  Field,
  KnownLanguages,
  LevelSelect,
  MethodSelect,
  SubmitRow,
  ToolLayout,
  selectClass,
  toolHead,
} from '@/components/tool-shell';
import { Link } from '@/core/i18n/navigation';
import { LanguagePageLink } from '@/components/language-page-link';
import {
  DISPLAY_CATEGORY_LABELS,
  estimate,
  getLanguage,
  listLanguages,
  parseEstimateParams,
} from '@/lib/fsi';
import type { Estimate } from '@/lib/fsi';
import { absoluteUrl, localePath, canonicalUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * Two to five languages side by side, at the same target and method.
 *
 * Distinct from the ranking pages, which answer "which is hardest overall"
 * from a fixed table. This answers "which of these specific ones, for me" —
 * the comparison is scoped to the languages you named and adjusted for what
 * you already speak, which is where the ordering can change. Someone who
 * speaks Spanish does not face the published Portuguese figure.
 */

const PATH = '/tools/compare-languages';
const MAX_PICKS = 5;

function Row({ e, cheapest }: { e: Estimate; cheapest: number }) {
  const multiple = e.totalHours / cheapest;
  return (
    <tr className="border-b border-border last:border-0">
      <td className="py-3 pr-4">
        <LanguagePageLink
          code={e.language.code}
          name={e.language.name}
          className="font-medium underline underline-offset-4"
        />
      </td>
      <td className="py-3 pr-4 tabular-nums">
        {e.totalHours.toLocaleString()}
      </td>
      <td className="py-3 pr-4 tabular-nums">
        {multiple === 1 ? '—' : `${multiple.toFixed(1)}×`}
      </td>
      <td className="py-3 pr-4 tabular-nums">{e.months.toFixed(0)} mo</td>
      <td className="py-3 text-muted-foreground">
        {DISPLAY_CATEGORY_LABELS[e.language.tier].fourTier}
      </td>
    </tr>
  );
}

function ComparePage() {
  const { action, url, results, input, picked } = Route.useLoaderData();
  const languages = listLanguages();
  const cheapest = results.length ? Math.min(...results.map((r) => r.totalHours)) : 0;

  return (
    <ToolLayout
      title="Compare languages side by side"
      url={url}
      slug="compare-languages"
      schemaName="Language difficulty comparison tool"
      schemaDescription="Compares two to five languages on study hours to the same CEFR level, adjusted for method and languages already spoken."
      intro={
        <p>
          Pick up to five. The ranking pages answer which language is hardest in
          general; this answers which of <em>these</em> is hardest for you, at
          the level you actually want.
        </p>
      }
    >
      <form method="get" action={action} className="mt-10 space-y-8 border-t border-border pt-8">
        <Field
          label="Languages to compare"
          htmlFor="pick"
          hint={`Hold ⌘ or Ctrl to select several — up to ${MAX_PICKS}.`}
        >
          <select
            id="pick"
            name="pick"
            multiple
            size={8}
            defaultValue={picked}
            className={`${selectClass} h-auto`}
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
              </option>
            ))}
          </select>
        </Field>

        <KnownLanguages selected={input.knownLanguageCodes} />
        <LevelSelect label="Level you are aiming for" defaultValue={input.targetLevel} />
        <MethodSelect defaultValue={input.method} />
        <SubmitRow label="Compare" />
      </form>

      {results.length > 0 && (
        <Answer
          headline={
            results.length === 1
              ? 'One language selected — pick at least two to compare.'
              : `${results[0].language.name} is the cheapest of these.`
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 pr-4 font-medium">Language</th>
                  <th className="py-2 pr-4 font-medium">Hours</th>
                  <th className="py-2 pr-4 font-medium">vs cheapest</th>
                  <th className="py-2 pr-4 font-medium">At your pace</th>
                  <th className="py-2 font-medium">FSI band</th>
                </tr>
              </thead>
              <tbody>
                {results.map((e) => (
                  <Row key={e.language.code} e={e} cheapest={cheapest} />
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The multiples are the robust part. Whatever you think of the
            absolute figures, they rest on the same assumptions for every row —
            so the ratio between two languages survives disagreements the
            individual numbers do not.
          </p>
          <p className="text-sm">
            <Link href="/how-we-test" className="underline underline-offset-4">
              How this is calculated
            </Link>
            , and{' '}
            <Link
              href="/hardest-languages-to-learn"
              className="underline underline-offset-4"
            >
              the full ranking
            </Link>{' '}
            if you want all thirty-one at once.
          </p>
        </Answer>
      )}

      {results.length === 0 && (
        <p className="mt-10 text-sm text-muted-foreground">
          Nothing selected yet. The comparison is adjusted for the languages you
          already speak, which is where the order sometimes changes — Portuguese
          is not the same project for a Spanish speaker as for anyone else.
        </p>
      )}
    </ToolLayout>
  );
}

export const Route = createFileRoute('/tools/compare-languages')({
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => {
    const locale = getLocale();
    const params = new URLSearchParams(
      Object.entries(deps ?? {}).flatMap(([k, v]) =>
        Array.isArray(v)
          ? v.map((x) => [k, String(x)] as [string, string])
          : [[k, String(v)] as [string, string]]
      )
    );
    const input = parseEstimateParams(params);

    // Total parsing, same contract as the rest of the tools: unknown codes are
    // dropped rather than throwing, and the list is capped so a hand-edited
    // URL cannot ask for thirty-one rows.
    const picked = params
      .getAll('pick')
      .filter((code) => getLanguage(code))
      .slice(0, MAX_PICKS);

    const results = picked
      .map((languageCode) =>
        estimate({
          languageCode,
          knownLanguageCodes: input.knownLanguageCodes,
          targetLevel: input.targetLevel,
          method: input.method,
          minutesPerDay: input.minutesPerDay,
          daysPerWeek: input.daysPerWeek,
        })
      )
      .sort((a, b) => a.totalHours - b.totalHours);

    return {
      locale,
      action: localePath(PATH, locale),
      url: canonicalUrl(PATH, locale),
      input,
      picked,
      results,
    };
  },
  head: ({ loaderData }) =>
    toolHead({
      path: PATH,
      locale: loaderData?.locale ?? 'en',
      title: 'Compare language difficulty side by side',
      description:
        'Put two to five languages next to each other on study hours to the same level, adjusted for how you study and what you already speak.',
    }),
  component: ComparePage,
});
