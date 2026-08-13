import { createFileRoute } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { JsonLd, breadcrumbSchema } from '@/components/seo/json-ld';
import { envConfigs } from '@/config';
import { listComparisons, resolveComparison } from '@/data/comparisons';
import { Link } from '@/core/i18n/navigation';
import { absoluteUrl, ogImageUrl, canonicalUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * Index of head-to-head comparisons.
 *
 * Exists for the same reason /courses does: the BreadcrumbList on
 * /compare/$pair names this as its parent, and a breadcrumb pointing at a 404
 * is a structured-data error (see docs/MISTAKES.md M-012).
 *
 * The list is short on purpose. Six merchants make fifteen possible pairs;
 * only the ones people genuinely weigh against each other are written.
 */

function CompareIndexPage() {
  const { url, pairs } = Route.useLoaderData();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Home', url: envConfigs.app_url },
          { name: 'Compare', url },
        ])}
      />
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-[68ch]">
          <h1 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            Straight comparisons
          </h1>
          <p className="mt-4 text-muted-foreground">
            Only the pairs people actually choose between. We have not run
            these products side by side for a month, so what you get is
            documented fact and a clear view of who each one suits — not a
            score we did not earn.
          </p>

          <ul className="mt-10 space-y-6">
            {pairs.map((p) => (
              <li
                key={p.slug}
                className="border-b border-border pb-6 last:border-0"
              >
                <Link
                  href={`/compare/${p.slug}`}
                  className="font-medium underline underline-offset-4"
                >
                  {p.aName} vs {p.bName}
                </Link>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {p.theDifference}
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
            A comparison only helps once you know what you are aiming at.{' '}
            <Link href="/calculator" className="underline underline-offset-4">
              Work out your target first
            </Link>{' '}
            — it usually rules one of the two out.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export const Route = createFileRoute('/compare/')({
  loader: () => {
    const locale = getLocale();
    const pairs = listComparisons()
      .map((c) => {
        const resolved = resolveComparison(c.slug);
        return resolved
          ? {
              slug: resolved.slug,
              aName: resolved.a.name,
              bName: resolved.b.name,
              theDifference: resolved.theDifference,
            }
          : null;
      })
      .filter((p): p is NonNullable<typeof p> => p !== null);
    return { locale, pairs, url: canonicalUrl('/compare', locale) };
  },
  head: ({ loaderData }) => {
    const url = loaderData?.url ?? `${envConfigs.app_url}/compare`;
    const title = `Language course comparisons | ${envConfigs.app_name}`;
    const description =
      'Head-to-head comparisons of the language courses people actually choose between, based on documented facts rather than scores we did not earn.';
    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:url', content: url },
        {
          property: 'og:image',
          content: ogImageUrl(),
        },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      links: [{ rel: 'canonical', href: url }],
    };
  },
  component: CompareIndexPage,
});
