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
 * comparison people search for, built from FSI's published figures rather
 * than someone's ranking, and each row leads to a page that says what the
 * hours are actually spent on.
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
            How long each language takes
          </h1>
          <p className="mt-4 text-muted-foreground">
            The Foreign Service Institute's published class-hour figures for
            reaching professional working proficiency, and what those hours
            actually go on. Ordered by difficulty, not by popularity.
          </p>

          <div className="mt-10 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 pr-4 font-medium">Language</th>
                  <th className="py-2 pr-4 font-medium">FSI hours</th>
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
                    <td className="py-3 pr-4 tabular-nums">{r.hours}</td>
                    <td className="py-3 capitalize text-muted-foreground">
                      {r.band}
                      {r.harder && (
                        <span className="ml-1 text-foreground">
                          + flagged harder
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
            , across all thirty we model.
          </p>

          <p className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
            These are FSI's figures for full-time classroom study, which is
            almost certainly not how you plan to learn.{' '}
            <Link href="/calculator" className="underline underline-offset-4">
              The calculator adjusts them
            </Link>{' '}
            for your target level, the languages you already speak, and how you
            actually study — and covers thirty languages, not just the six
            written up here.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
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
          harder: language.harderWithinTier,
          category: DISPLAY_CATEGORY_LABELS[language.tier].fourTier,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)
      // Hardest last: the page reads as a ramp rather than a scare.
      .sort((a, b) => a.hours - b.hours);
    return { locale, rows, url: canonicalUrl('/how-long-to-learn', locale) };
  },
  head: ({ loaderData }) => {
    const url = loaderData?.url ?? `${envConfigs.app_url}/how-long-to-learn`;
    const title = `How long each language takes | ${envConfigs.app_name}`;
    const description =
      "FSI's published class-hour figures for every language we have written up, and what those hours actually go on.";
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
