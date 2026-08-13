import { createFileRoute } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { envConfigs } from '@/config';
import { absoluteUrl } from '@/lib/urls';
import { Link } from '@/core/i18n/navigation';
import { buildProfileKey } from '@/lib/tracking';
import {
  budgetBand,
  buildEstimateParams,
  cefrToHsk,
  estimate,
  getMethodProfile,
  parseEstimateParams,
  recommend,
} from '@/lib/fsi';
import type { Estimate, MatchResult } from '@/lib/fsi';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * The answer page.
 *
 * `noindex`, deliberately. Every combination of seven inputs is a distinct
 * URL, and letting Google index them would be exactly the mass-produced
 * template-page pattern docs/SEO.md forbids. The page still renders fully
 * server-side so a link pasted into a Reddit comment shows a real answer.
 *
 * No affiliate links here either — recommendations link through to
 * /courses/*, which is where outbound links are allowed. That keeps the whole
 * calculator → results path clean enough to post anywhere.
 */

function formatMonths(months: number): string {
  if (months < 1) return `${Math.round(months * 30)} days`;
  if (months < 24) return `${months.toFixed(months < 10 ? 1 : 0)} months`;
  return `${(months / 12).toFixed(1)} years`;
}

function ResultsPage() {
  const { result, match, input, canonical, profile } = Route.useLoaderData();
  const method = getMethodProfile(input.method);
  const hsk = result.language.code === 'zh' ? cefrToHsk(input.targetLevel) : null;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-[68ch]">
          {/* The single most valuable thing this site says goes first, above
              any number — a plausible-looking figure for an impossible plan
              is worse than no figure at all. */}
          {match.ceilingWarning && (
            <div className="mb-8 rounded-lg border border-foreground/20 bg-foreground/[0.03] p-5">
              <h2 className="font-serif text-lg">
                {method.label} will not get you to {input.targetLevel}.
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                This method tops out around {match.ceilingWarning.ceiling}. The
                hours below are what it would take <em>if</em> it could, not a
                prediction that it will. To actually reach{' '}
                {input.targetLevel} you need feedback on what you produce —
                which means a tutor or a class at some point.
              </p>
            </div>
          )}

          <h1 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            {result.language.name} to {input.targetLevel}
            {hsk ? ` (about HSK ${hsk})` : ''}
          </h1>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Stat value={result.totalHours.toLocaleString()} label="study hours" />
            <Stat value={formatMonths(result.months)} label="at your pace" />
            <Stat
              value={`${result.hoursPerWeek}h`}
              label="per week, as entered"
            />
          </div>

          <Breakdown result={result} />

          <section className="mt-12 border-t border-border pt-8">
            <h2 className="font-serif text-xl">What we'd suggest</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Ordered by how well each fits what you told us — never by what it
              pays us. Free options are included on purpose.
            </p>
            <ul className="mt-6 space-y-6">
              {match.recommendations.map((rec) => (
                <li
                  key={rec.merchant.slug}
                  className="border-b border-border pb-6 last:border-0"
                >
                  <div className="flex items-baseline gap-3">
                    <h3 className="font-medium">{rec.merchant.name}</h3>
                    {rec.free && (
                      <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                        free — we earn nothing
                      </span>
                    )}
                  </div>
                  <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                    {rec.reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-medium">
                      Who this is wrong for
                    </summary>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                      {rec.notFor.map((n) => (
                        <li key={n}>{n}</li>
                      ))}
                    </ul>
                  </details>
                  {/* Carry the calculator fingerprint through to the merchant
                      page, which forwards it to /go. Without this hand-off
                      every real conversion logs an empty profile and the
                      "which query cluster converted" question — the whole
                      reason the column exists — becomes unanswerable. */}
                  <Link
                    href={`/courses/${rec.merchant.slug}?p=${encodeURIComponent(profile)}`}
                    className="mt-3 inline-block text-sm underline underline-offset-4"
                  >
                    More on {rec.merchant.name}
                  </Link>
                </li>
              ))}
            </ul>

            {match.excluded.length > 0 && (
              <details className="mt-8 text-sm text-muted-foreground">
                <summary className="cursor-pointer font-medium text-foreground">
                  What we ruled out, and why
                </summary>
                <ul className="mt-3 space-y-1">
                  {match.excluded.map((e) => (
                    <li key={e.merchant.slug}>
                      <strong className="text-foreground">
                        {e.merchant.name}
                      </strong>{' '}
                      — {e.reason}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>

          <section className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
            <h2 className="font-serif text-lg text-foreground">
              What this estimate assumes
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              {result.caveats.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <p className="mt-4">
              <Link href="/how-we-test" className="underline underline-offset-4">
                Every coefficient, and where it came from
              </Link>
              {' · '}
              <Link
                href={`/calculator`}
                className="underline underline-offset-4"
              >
                Change your answers
              </Link>
            </p>
            <p className="mt-4 break-all text-xs">
              Shareable link: {canonical}
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-lg border border-border p-5">
      <div className="font-serif text-3xl">{value}</div>
      <div className="mt-1 text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

function Breakdown({ result }: { result: Estimate }) {
  const b = result.breakdown;
  const rows: [string, string][] = [
    ['FSI baseline to professional proficiency', `${b.baselineHours} h`],
    [`Share of that needed for ${result.targetLevel}`, `× ${b.targetLevelFactor}`],
    ['Languages you already speak', `× ${b.relatedLanguageFactor}`],
    ['How you are studying', `× ${b.methodFactor}`],
  ];
  if (b.withinTierFactor !== 1) {
    rows.push(['Harder than others in its group', `× ${b.withinTierFactor}`]);
  }

  return (
    <details className="mt-6">
      <summary className="cursor-pointer text-sm font-medium">
        How that number was built
      </summary>
      <table className="mt-3 w-full text-sm">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-b border-border last:border-0">
              <td className="py-2 pr-4 text-muted-foreground">{label}</td>
              <td className="py-2 text-right tabular-nums">{value}</td>
            </tr>
          ))}
          <tr className="font-medium">
            <td className="py-2 pr-4">Total</td>
            <td className="py-2 text-right tabular-nums">
              {result.totalHours.toLocaleString()} h
            </td>
          </tr>
        </tbody>
      </table>
    </details>
  );
}

export const Route = createFileRoute('/results')({
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => {
    const params = new URLSearchParams(
      Object.entries(deps ?? {}).flatMap(([key, value]) =>
        Array.isArray(value)
          ? value.map((v) => [key, String(v)] as [string, string])
          : [[key, String(value)] as [string, string]]
      )
    );
    const input = parseEstimateParams(params);
    const result = estimate(input);
    const match: MatchResult = recommend(input, result);
    const locale = getLocale();
    const canonical = `${
      absoluteUrl('/results', locale)
    }?${buildEstimateParams(input).toString()}`;
    const profile = buildProfileKey({
      language: input.languageCode,
      target: input.targetLevel,
      method: input.method,
      budgetBand: budgetBand(input.monthlyBudgetUsd),
    });
    return { input, result, match, canonical, locale, profile };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { result, input } = loaderData;
    return {
      meta: [
        {
          title: `${result.language.name} to ${input.targetLevel} — ${result.totalHours} hours | ${envConfigs.app_name}`,
        },
        // Every input combination is its own URL. Indexing them would be the
        // bulk template-page pattern this project refuses to build.
        { name: 'robots', content: 'noindex, follow' },
      ],
      links: [
        {
          rel: 'canonical',
          href: absoluteUrl('/calculator', loaderData.locale),
        },
      ],
    };
  },
  component: ResultsPage,
});
