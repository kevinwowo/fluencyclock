import { createFileRoute, notFound } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import {
  JsonLd,
  articleSchema,
  breadcrumbSchema,
  faqSchema,
} from '@/components/seo/json-ld';
import { AUTHOR, PUBLISHER } from '@/data/author';
import { envConfigs } from '@/config';
import { ComparisonAnalysis } from '@/components/comparison-analysis';
import { Link } from '@/core/i18n/navigation';
import {
  daysSincePriceCheck,
  describePrice,
  type Merchant,
  pricingCheckedOn,
  STALE_AFTER_DAYS,
} from '@/data/merchants';
import { resolveComparison } from '@/data/comparisons';
import { getMethodProfile } from '@/lib/fsi';
import { absoluteUrl, ogImageUrl, canonicalUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * Head-to-head comparison. One of two route groups allowed affiliate links.
 *
 * The scope of what these pages claim is deliberately narrow, and the page
 * says so out loud: we have not run side-by-side trials. What is compared is
 * documented and checkable — method, price, level ceiling, who each product
 * is wrong for — plus the same matching logic the calculator applies.
 *
 * That constraint is also the differentiation. Every "X vs Y" page in this
 * niche implies testing that did not happen; saying what we actually know is
 * both more useful and the only version that survives contact with a reader
 * who owns one of the products.
 */

function describeCommission(a: Merchant, b: Merchant): string {
  const paid = [a, b].filter((m) => m.commission.type !== 'none');
  if (paid.length === 0) {
    return 'We earn nothing from either of these. Both are here because they are genuinely good.';
  }
  if (paid.length === 1) {
    return `We may earn a commission if you sign up to ${paid[0].name} through the link below, at no extra cost to you. We earn nothing from ${
      [a, b].find((m) => m.commission.type === 'none')!.name
    }, which has not changed how they are ranked.`;
  }
  return 'We may earn a commission if you sign up to either of these through the links below, at no extra cost to you. Both pay us; that has not changed what we say about them.';
}

function ComparePage() {
  const { comparison, url, path, stale } = Route.useLoaderData();
  const { a, b } = comparison;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd
        data={faqSchema([
          {
            question: `What is the actual difference between ${a.name} and ${b.name}?`,
            answer: comparison.theDifference,
          },
          {
            question: `Who should choose ${a.name}?`,
            answer: comparison.pickA,
          },
          {
            question: `Who should choose ${b.name}?`,
            answer: comparison.pickB,
          },
          ...(comparison.neither
            ? [
                {
                  question: 'Is there a case for neither?',
                  answer: comparison.neither,
                },
              ]
            : []),
        ])}
      />
      {/* The only page type on the site without an author or Article schema
          was this one — the page that carries the affiliate links, and so
          the one where who wrote it matters most. */}
      <JsonLd
        data={articleSchema({
          headline: `${a.name} vs ${b.name}`,
          description: comparison.seoDescription ?? comparison.theDifference,
          url,
          datePublished: comparison.updated_at,
          dateModified: comparison.updated_at,
          authorName: AUTHOR.name,
          authorUrl: `${envConfigs.app_url}${AUTHOR.url}`,
          authorId: `${envConfigs.app_url}${AUTHOR.id}`,
          image: ogImageUrl(),
          publisherName: PUBLISHER.name,
          publisherUrl: envConfigs.app_url,
          publisherId: `${envConfigs.app_url}${PUBLISHER.id}`,
          publisherLogo: `${envConfigs.app_url}${PUBLISHER.logo}`,
          inLanguage: 'en',
        })}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Home', url: envConfigs.app_url },
          { name: 'Compare', url: `${envConfigs.app_url}/compare` },
          { name: `${a.name} vs ${b.name}`, url },
        ])}
      />
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <article className="mx-auto max-w-[68ch]">
          <p className="rounded-lg border border-border bg-foreground/[0.03] px-4 py-3 text-sm text-muted-foreground">
            <strong className="text-foreground">Disclosure:</strong>{' '}
            {describeCommission(a, b)}
          </p>

          <h1 className="mt-8 font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            {a.name} vs {b.name}
          </h1>

          {/* States the basis plainly: published terms and method, not a
              hands-on trial. Claiming testing that did not happen is the
              failure this page type exists to avoid. */}
          <p className="mt-3 text-sm text-muted-foreground">
            By{' '}
            <Link href={AUTHOR.url} className="underline underline-offset-4">
              {AUTHOR.name}
            </Link>
            . Compared from published pricing and teaching method, not a
            side-by-side trial. Last reviewed {comparison.updated_at}.{' '}
            <Link href="/how-we-test" className="underline underline-offset-4">
              How we compare
            </Link>
            .
          </p>

          <p className="mt-6 border-l-2 border-foreground/40 pl-5 text-lg leading-relaxed">
            {comparison.theDifference}
          </p>

          <section className="mt-10 border-t border-border pt-8">
            <h2 className="font-serif text-xl">Side by side</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="py-2 pr-4 font-medium" />
                    <th className="py-2 pr-4 font-medium">{a.name}</th>
                    <th className="py-2 font-medium">{b.name}</th>
                  </tr>
                </thead>
                <tbody>
                  <Row label="How you study">
                    {[a, b].map((m) =>
                      m.methods.map((x) => getMethodProfile(x).label).join(', ')
                    )}
                  </Row>
                  <Row label="Model planning ceiling (estimate)">
                    {[a.supportsUpTo, b.supportsUpTo]}
                  </Row>
                  <Row label="Typical cost">
                    {[a, b].map((m) => describePrice(m.pricing))}
                  </Row>
                  <Row label="Last checked">
                    {[pricingCheckedOn(a), pricingCheckedOn(b)]}
                  </Row>
                </tbody>
              </table>
            </div>
            {stale && (
              <p className="mt-3 text-sm text-muted-foreground">
                Some of these terms were last checked over {STALE_AFTER_DAYS}{' '}
                days ago. Confirm current pricing on the merchant's own site
                before deciding.
              </p>
            )}
          </section>

          <Verdict title={`Pick ${a.name} if`} body={comparison.pickA} />
          <Verdict title={`Pick ${b.name} if`} body={comparison.pickB} />
          {comparison.neither && (
            <Verdict title="Pick neither if" body={comparison.neither} />
          )}

          <ComparisonAnalysis a={a} b={b} />

          <section className="mt-12 border-t border-border pt-8">
            <h2 className="font-serif text-xl">Who each one is wrong for</h2>
            <div className="mt-4 grid gap-8 sm:grid-cols-2">
              {[a, b].map((m) => (
                <div key={m.slug}>
                  <h3 className="font-medium">{m.name}</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                    {m.notFor.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-10 flex flex-wrap gap-3">
            {[a, b].map((m) => (
              <a
                key={m.slug}
                href={`/go/${m.slug}?from=${encodeURIComponent(path)}`}
                rel={
                  m.commission.type === 'none'
                    ? 'nofollow noopener'
                    : 'sponsored nofollow noopener'
                }
                target="_blank"
                className="inline-flex h-11 items-center rounded-full border border-foreground px-6 text-sm font-medium transition-colors hover:bg-foreground hover:text-background"
              >
                Visit {m.name}
              </a>
            ))}
          </div>

          <section className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
            <h2 className="font-serif text-lg text-foreground">
              What this comparison is not
            </h2>
            <p className="mt-3">
              We have not run these two side by side for a month and scored
              them. Everything above is either documented fact — price, method,
              the level each product covers — or the same matching logic the
              calculator uses. You will not find a star rating here, because we
              have not earned the right to give one.
            </p>
            <p className="mt-3">
              <Link href="/calculator" className="underline underline-offset-4">
                Work out what your target actually takes
              </Link>{' '}
              first — it changes which of these two is even a candidate.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: [string, string] | string[];
}) {
  return (
    <tr className="border-b border-border last:border-0">
      <td className="py-2 pr-4 text-muted-foreground">{label}</td>
      <td className="py-2 pr-4">{children[0]}</td>
      <td className="py-2">{children[1]}</td>
    </tr>
  );
}

function Verdict({ title, body }: { title: string; body: string }) {
  return (
    <section className="mt-8">
      <h2 className="font-serif text-xl">{title}</h2>
      <p className="mt-2 leading-7 text-muted-foreground">{body}</p>
    </section>
  );
}

export const Route = createFileRoute('/compare/$pair')({
  loader: ({ params }) => {
    const comparison = resolveComparison(params.pair);
    if (!comparison) throw notFound();
    const locale = getLocale();
    const path = `/compare/${comparison.slug}`;
    const now = new Date();
    return {
      comparison,
      locale,
      path,
      url: canonicalUrl(path, locale),
      stale:
        daysSincePriceCheck(comparison.a, now) > STALE_AFTER_DAYS ||
        daysSincePriceCheck(comparison.b, now) > STALE_AFTER_DAYS,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { comparison, url } = loaderData;
    const title = `${comparison.seoTitle ?? `${comparison.a.name} vs ${comparison.b.name} — which fits you`} | ${envConfigs.app_name}`;
    const description = comparison.seoDescription ?? comparison.theDifference;
    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:type', content: 'article' },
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
  component: ComparePage,
});
