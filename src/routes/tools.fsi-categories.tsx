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
  TIER_HOURS,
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
 * circulate, so "Category IV" is ambiguous by itself, and because the State
 * Department publishes its chart as an image, which is why per-language
 * assignments have to travel through third-party reproductions.
 *
 * Both schemes are shown for every band. Keying anything on a Roman numeral
 * would inherit somebody else's ambiguity permanently — see docs/MISTAKES.md
 * M-005, where treating I–V as official was the original error.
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
      schemaDescription="Every language the Foreign Service Institute publishes an hour figure for, with both circulating category numbering schemes."
      intro={
        <p>
          Every language FSI publishes a figure for, its class hours, and{' '}
          <strong>both</strong> category numbering schemes — because two
          incompatible ones are in circulation and a Roman numeral on its own
          does not tell you which.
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
          Nothing matching “{query}”. FSI teaches what its diplomats need, so
          plenty of genuinely difficult languages — Navajo, Basque, Icelandic —
          have no published figure at all. A ranking that includes them has
          switched sources without saying so.
        </p>
      )}

      <div className="mt-10 space-y-10">
        {TIER_ORDER.map((tier) => {
          const inTier = rows.filter((r) => r.tier === tier);
          if (!inTier.length) return null;
          const label = DISPLAY_CATEGORY_LABELS[tier];
          return (
            <section key={tier}>
              <h2 className="font-serif text-xl font-normal">
                {TIER_HOURS[tier].toLocaleString()} class hours
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">
                  {label.fourTier}
                </span>{' '}
                in the four-tier scheme ·{' '}
                <span className="font-medium text-foreground">
                  {label.fiveTier}
                </span>{' '}
                in the five-tier scheme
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
                    {r.harderWithinTier && (
                      <span
                        className="text-muted-foreground"
                        title="FSI marks this language as usually harder than others in its band"
                      >
                        {' '}
                        ·{' '}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              {inTier.some((r) => r.harderWithinTier) && (
                <p className="mt-3 text-xs text-muted-foreground">
                  A dot marks a language FSI flags as usually harder than others
                  in the same band. No separate hour figure is published for
                  those, so ours applies an estimated penalty.
                </p>
              )}
            </section>
          );
        })}
      </div>

      <section className="mt-14 border-t border-border pt-8 text-sm text-muted-foreground">
        <h2 className="font-medium text-foreground">
          Why two numbering schemes exist
        </h2>
        <p className="mt-3">
          The hour bands are stable; the numbering is not. The four-tier scheme
          places German at Category II. The five-tier scheme carves out a
          separate Category II for a small group, pushing German to III and
          everything below it down a number. So "Japanese is Category IV" and
          "Japanese is Category V" are the same claim in two vocabularies.
        </p>
        <p className="mt-3">
          The practical rule: <strong>ask for the hours.</strong> A page quoting
          a category with no hour figure cannot be reconciled with any other
          page, and 600 / 900 / 1,100 / 2,200 are the quantities that actually
          mean something.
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
        intro="Where this table comes from. The State Department publishes its category chart as an image, so per-language assignment comes from independent reproductions that agree with each other and with the official hour bands."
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
        harderWithinTier: Boolean(l.harderWithinTier),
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
        'Look up any language FSI publishes a figure for: its class hours and both circulating category numbering schemes, because a Roman numeral alone is ambiguous.',
    }),
  component: FsiCategoriesPage,
});
