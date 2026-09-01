import { createFileRoute } from '@tanstack/react-router';

import { Sources } from '@/components/sources';
import {
  Field,
  SubmitRow,
  ToolLayout,
  inputClass,
  toolHead,
} from '@/components/tool-shell';
import { Link } from '@/core/i18n/navigation';
import { BASELINE_SOURCE_IDS } from '@/data/sources';
import {
  DISPLAY_CATEGORY_LABELS,
  FSI_MODEL,
  listLanguages,
} from '@/lib/fsi';
import type { FsiTier } from '@/lib/fsi';
import { absoluteUrl, localePath, canonicalUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * The underlying table, searchable.
 *
 * A reference lookup rather than a calculation — nothing here is personalised.
 * It exists because two incompatible numbering schemes for the FSI categories
 * circulate, so "Category IV" is ambiguous by itself. The current NFATC page
 * and a legacy five-category form circulate together.
 *
 * Both labels are shown for reconciliation, but only the current NFATC values
 * drive model v2. Keying on a legacy Roman numeral or hour constant would mix
 * different source versions and different endpoints.
 */

const PATH = '/tools/fsi-categories';
const TIER_ORDER: FsiTier[] = ['similar', 'moderate', 'hard', 'super-hard'];

function FsiCategoriesPage() {
  const { action, url, query, rows, hasScenario } = Route.useLoaderData();

  return (
    <ToolLayout
      title="FSI category lookup"
      url={url}
      slug="fsi-categories"
      schemaName="FSI language difficulty category lookup"
      schemaDescription="Every language named on the current NFATC training-timeline page, with current class hours and the legacy category label."
      intro={
        <p>
          Every language named on the current NFATC timeline, its class hours,
          and the legacy category label readers may still encounter. Model v2
          uses only the current values and its{' '}
          <strong>{FSI_MODEL.target}</strong> endpoint.
        </p>
      }
    >
      <form method="get" action={action} className="mt-10 border-t border-border pt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Field label="Search a language" htmlFor="q">
              <input
                id="q"
                name="q"
                type="search"
                defaultValue={query}
                placeholder="Vietnamese"
                className={inputClass}
              />
            </Field>
          </div>
          <SubmitRow label="Look it up" />
        </div>
      </form>

      {query && rows.length === 0 && (
        <p className="mt-8 text-sm text-muted-foreground">
          Nothing matching “{query}”. The current NFATC page does not name
          every language. Icelandic, for example, appears in legacy material
          but not on the current page; Navajo and Basque are absent there too.
          Model v2 returns nothing rather than mixing source versions.
        </p>
      )}

      <div className="mt-10 space-y-10">
        {TIER_ORDER.map((tier) => {
          const inTier = rows.filter((r) => r.tier === tier);
          if (!inTier.length) return null;
          const label = DISPLAY_CATEGORY_LABELS[tier];
          const tierHours = inTier.map((row) => row.hours);
          const minHours = Math.min(...tierHours);
          const maxHours = Math.max(...tierHours);
          return (
            <section key={tier}>
              <h2 className="font-serif text-xl font-normal">
                {minHours === maxHours
                  ? minHours.toLocaleString()
                  : `${minHours.toLocaleString()}–${maxHours.toLocaleString()}`}{' '}
                class hours
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">
                  {label.fourTier}
                </span>{' '}
                current ·{' '}
                <span className="font-medium text-foreground">
                  {label.fiveTier}
                </span>{' '}
                legacy five-category label
              </p>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {inTier.map((r) => (
                  <li key={r.code}>
                    {hasScenario.includes(r.code) ? (
                      <Link
                        href={`/how-long-to-learn/${r.slug}`}
                        className="underline underline-offset-4"
                      >
                        {r.name}
                      </Link>
                    ) : (
                      r.name
                    )}
                    <span className="text-muted-foreground">
                      {' '}
                      — {r.hours.toLocaleString()} h / {r.weeks} weeks
                      {r.baselineKind === 'derived-from-official' ? ' *' : ''}
                    </span>
                  </li>
                ))}
              </ul>
              {inTier.some((r) => r.baselineKind === 'derived-from-official') && (
                <p className="mt-3 text-xs text-muted-foreground">
                  * Category I hours are transparent arithmetic: the page lists
                  each language's weeks and a typical 23 class hours per week.
                </p>
              )}
            </section>
          );
        })}
      </div>

      <section className="mt-14 border-t border-border pt-8 text-sm text-muted-foreground">
        <h2 className="font-medium text-foreground">
          Why old tables do not match this one
        </h2>
        <p className="mt-3">
          The current page uses four categories and an integrated Speaking +
          Listening score. A separate current Foreign Affairs Manual table and
          many older five-category reproductions use S-3/R-3 and older
          timelines. The labels overlap; the target and numbers do not always.
        </p>
        <p className="mt-3">
          The practical rule: <strong>ask for the source version, endpoint and
          hours.</strong> Model v2 uses 552–690 / 828 / 1,012 / 2,200 class
          hours. The old 600 / 900 / 1,100 sequence describes a different table,
          not an alternate spelling of the current one.
        </p>
        <p className="mt-3">
          <Link
            href="/blog/fsi-category-confusion"
            className="underline underline-offset-4"
          >
            The longer version
          </Link>
          , including how this site got it wrong first.
        </p>
      </section>

      <Sources
        ids={BASELINE_SOURCE_IDS}
        intro="The current State Department page names the languages, weeks, class-hour bands and integrated Speaking + Listening endpoint used here."
      />
    </ToolLayout>
  );
}

export const Route = createFileRoute('/tools/fsi-categories')({
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const locale = getLocale();
    const params = new URLSearchParams(
      Object.entries(deps ?? {}).flatMap(([k, v]) =>
        Array.isArray(v)
          ? v.map((x) => [k, String(x)] as [string, string])
          : [[k, String(v)] as [string, string]]
      )
    );
    const query = (params.get('q') ?? '').trim().slice(0, 40);
    const needle = query.toLowerCase();

    const { publishedScenarios } = await import('@/content/scenarios');
    const scenarios = publishedScenarios();

    const rows = listLanguages()
      .filter((l) => !needle || l.name.toLowerCase().includes(needle))
      .map((l) => ({
        code: l.code,
        name: l.name,
        tier: l.tier,
        hours: l.baselineHours,
        weeks: l.baselineWeeks,
        baselineKind: l.baselineKind,
        slug:
          scenarios.find((s) => s.languageCode === l.code)?.slug ?? l.code,
      }));

    return {
      locale,
      action: localePath(PATH, locale),
      url: canonicalUrl(PATH, locale),
      query,
      rows,
      hasScenario: scenarios.map((s) => s.languageCode),
    };
  },
  head: ({ loaderData }) =>
    toolHead({
      path: PATH,
      locale: loaderData?.locale ?? 'en',
      title: 'FSI language categories and class hours',
      description:
        'Look up every language on the current NFATC timeline: current class hours, weeks, endpoint and the legacy category label readers may still see.',
    }),
  component: FsiCategoriesPage,
});
