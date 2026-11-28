import { createFileRoute } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { JsonLd, breadcrumbSchema } from '@/components/seo/json-ld';
import { envConfigs } from '@/config';
import { publishedScenarios } from '@/content/scenarios';
import { Link } from '@/core/i18n/navigation';
import { DISPLAY_CATEGORY_LABELS, getLanguage } from '@/lib/fsi';
import { absoluteUrl, ogImageUrl, canonicalUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * Index of scenario pages, ordered by how much work the language is.
 *
 * Doubles as the honest version of a "hardest languages" listicle: the same
 * comparison people search for, built from current NFATC programme baselines
 * rather than someone's invented ranking, and each row leads to a page that
 * states the benchmark's conditions and the site's assumptions.
 */

function ScenarioIndexPage() {
  const { url, rows } = Route.useLoaderData();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Home', url: envConfigs.app_url },
          { name: 'How long to learn', url },
        ])}
      />
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-[68ch]">
          <h1 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            How long does it take to learn a language?
          </h1>
          {/* The answer, computed from the rows below so it cannot drift from
              the table. This page is the natural home for "how long does it
              take to learn a language" (1,900/mo, forums in the top two), and
              it was titled "How long each language takes" and opened with
              methodology — position 37.6 for that query (GSC, to 2026-11-27). */}
          <p className="mt-4 text-lg leading-relaxed">
            Between {fmtHours(rows[0].hours)} and{' '}
            {fmtHours(rows[rows.length - 1].hours)} class hours for an English
            speaker, depending almost entirely on which language.{' '}
            {listNames(rows.filter((r) => r.hours === rows[0].hours))} sit at
            the low end;{' '}
            {listNames(
              rows.filter((r) => r.hours === rows[rows.length - 1].hours)
            )}{' '}
            at the top. Your own timeline depends on hours a week and how you
            study, which each language page below works out.
          </p>
          <p className="mt-4 text-muted-foreground">
            Current NFATC programme baselines for reaching an integrated ILR 3
            in speaking and listening, and what those hours actually go on.
            Categories II–IV print hour totals; Category I values are this
            site&rsquo;s transparent weeks×23 derivations. Ordered by hours, not
            by popularity.
          </p>

          <div className="mt-10 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 pr-4 font-medium">Language</th>
                  <th className="py-2 pr-4 font-medium">
                    Model v2 baseline hours
                  </th>
                  <th className="py-2 font-medium">Band</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.slug}
                    className="border-b border-border last:border-0"
                  >
                    <td className="py-3 pr-4">
                      <Link
                        href={`/how-long-to-learn/${r.slug}`}
                        className="font-medium underline underline-offset-4"
                      >
                        {r.name}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 tabular-nums">
                      {r.hours}
                      {r.baselineKind === 'derived-from-official' ? ' *' : ''}
                    </td>
                    <td className="py-3 capitalize text-muted-foreground">
                      {r.band}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-muted-foreground">
              * Derived from the language&rsquo;s listed weeks and the page&rsquo;s
              typical 23 class hours per week. Unmarked rows use an hour total
              printed by the current source.
            </p>
          </div>

          <ul className="mt-10 space-y-6">
            {rows.map((r) => (
              <li
                key={r.slug}
                className="border-b border-border pb-6 last:border-0"
              >
                <Link
                  href={`/how-long-to-learn/${r.slug}`}
                  className="font-medium underline underline-offset-4"
                >
                  {r.title}
                </Link>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {r.description}
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-10 text-sm text-muted-foreground">
            Looking at this the other way round?{' '}
            <Link
              href="/hardest-languages-to-learn"
              className="underline underline-offset-4"
            >
              The hardest languages
            </Link>{' '}
            and{' '}
            <Link
              href="/easiest-languages-to-learn"
              className="underline underline-offset-4"
            >
              the easiest
            </Link>
            , across the 30 languages with scenario pages.
          </p>

          <p className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
            These baselines come from a programme whose current page describes
            a typical week as 23 class hours plus 17 hours of self-study, which
            is almost certainly not how you plan to learn.{' '}
            <Link href="/calculator" className="underline underline-offset-4">
              The calculator adjusts them
            </Link>{' '}
            for your target level, the languages you already speak, and how you
            actually study. It covers all 31 modelled languages, including
            Malay, which does not have a separate scenario page.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function fmtHours(n: number): string {
  return n.toLocaleString('en-US');
}

function listNames(rows: { name: string }[]): string {
  const names = rows.map((r) => r.name);
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export const Route = createFileRoute('/how-long-to-learn/')({
  loader: () => {
    const locale = getLocale();
    const rows = publishedScenarios(locale)
      .map((meta) => {
        const language = getLanguage(meta.languageCode);
        if (!language) return null;
        return {
          slug: meta.slug,
          title: meta.title,
          description: meta.description,
          name: language.name,
          hours: language.baselineHours,
          band: language.tier.replace('-', ' '),
          category: DISPLAY_CATEGORY_LABELS[language.tier].fourTier,
          baselineKind: language.baselineKind,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)
      // Hardest last: the page reads as a ramp rather than a scare.
      .sort((a, b) => a.hours - b.hours);
    return { locale, rows, url: canonicalUrl('/how-long-to-learn', locale) };
  },
  head: ({ loaderData }) => {
    const url = loaderData?.url ?? `${envConfigs.app_url}/how-long-to-learn`;
    const rows = loaderData?.rows ?? [];
    const title = `How Long Does It Take to Learn a Language? | ${envConfigs.app_name}`;
    const description = rows.length
      ? `${rows.length} languages compared, from ${fmtHours(rows[0].hours)} class hours for those closest to English to ${fmtHours(rows[rows.length - 1].hours)} for the hardest. See each timeline at your own pace.`
      : 'Class hours for every language with a write-up, from the closest to English to the hardest.';
    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:url', content: url },
        { property: 'og:image', content: ogImageUrl() },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      links: [{ rel: 'canonical', href: url }],
    };
  },
  component: ScenarioIndexPage,
});
