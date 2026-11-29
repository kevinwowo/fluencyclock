import { createFileRoute, notFound } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import {
  JsonLd,
  breadcrumbSchema,
  productSchema,
} from '@/components/seo/json-ld';
import { MerchantAnalysis } from '@/components/merchant-analysis';
import { envConfigs } from '@/config';
import { absoluteUrl, ogImageUrl, canonicalUrl } from '@/lib/urls';
import { Link } from '@/core/i18n/navigation';
import {
  daysSincePriceCheck,
  describePrice,
  getMerchant,
  type Merchant,
  pricingCheckedOn,
  STALE_AFTER_DAYS,
} from '@/data/merchants';
import { getMethodProfile } from '@/lib/fsi';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * Merchant page — one of only two route groups allowed to carry affiliate
 * links (the other is /compare/*). Outbound links go through /go/$merchant so
 * the click is attributed to this page.
 *
 * The FTC disclosure sits at the top of the page, above the first link, not
 * in the footer. That is what "clear and conspicuous" means, and burying it
 * is both a compliance problem and a trust problem.
 */

function describeCommission(merchant: Merchant): string {
  switch (merchant.commission.type) {
    case 'none':
      return 'We earn nothing if you use this. It is here because it is genuinely good.';
    default:
      return 'If you sign up through the link below, we may earn a commission at no extra cost to you.';
  }
}

function CoursePage() {
  const { merchant, url, stale, profile } = Route.useLoaderData();
  const paid = merchant.commission.type !== 'none';

  // Forward the calculator fingerprint that /results handed us, so the click
  // is attributable to a query cluster and not just to this page.
  const goHref =
    `/go/${merchant.slug}?from=${encodeURIComponent(`/courses/${merchant.slug}`)}` +
    (profile ? `&p=${encodeURIComponent(profile)}` : '');

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd
        data={productSchema({
          name: merchant.name,
          description: merchant.bestFor,
          url,
          brand: merchant.name,
        })}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Courses', url: `${envConfigs.app_url}/courses` },
          { name: merchant.name, url },
        ])}
      />
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-[68ch]">
          {/* Disclosure first, above any link. */}
          <p className="rounded-lg border border-border bg-foreground/[0.03] px-4 py-3 text-sm text-muted-foreground">
            <strong className="text-foreground">Disclosure:</strong>{' '}
            {describeCommission(merchant)}
          </p>

          <h1 className="mt-8 font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            {merchant.name}
          </h1>
          <p className="mt-4 text-muted-foreground">{merchant.bestFor}</p>

          <dl className="mt-8 grid gap-x-8 gap-y-3 border-y border-border py-6 text-sm sm:grid-cols-2">
            <Row label="How you study">
              {merchant.methods
                .map((m) => getMethodProfile(m).label)
                .join(', ')}
            </Row>
            <Row label="Supports up to">{merchant.supportsUpTo}</Row>
            <Row label="Typical cost">
              {describePrice(merchant.pricing)}
              {merchant.pricing.model === 'one-off' && merchant.pricing.note && (
                <span className="block text-xs text-muted-foreground">
                  {merchant.pricing.note}
                </span>
              )}
            </Row>
            <Row label="Last checked">
              {pricingCheckedOn(merchant)}
              {stale && (
                <span className="ml-2 text-foreground">
                  — over {STALE_AFTER_DAYS} days ago, treat with caution
                </span>
              )}
            </Row>
          </dl>

          <section className="mt-8">
            <h2 className="font-serif text-xl">Who this is wrong for</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
              {merchant.notFor.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </section>

          <MerchantAnalysis merchant={merchant} />

          <div className="mt-10">
            <a
              href={goHref}
              rel={paid ? 'sponsored nofollow noopener' : 'nofollow noopener'}
              target="_blank"
              className="inline-flex h-12 items-center rounded-full bg-foreground px-8 font-medium text-background transition-opacity hover:opacity-90"
            >
              Visit {merchant.name}
            </a>
          </div>

          <p className="mt-10 text-sm text-muted-foreground">
            Not sure this is the right fit?{' '}
            <Link href="/calculator" className="underline underline-offset-4">
              Work out what your target actually takes
            </Link>{' '}
            first.
          </p>
        </div>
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
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-foreground">{children}</dd>
    </div>
  );
}

export const Route = createFileRoute('/courses/$slug')({
  loaderDeps: ({ search }) => ({ p: (search as { p?: string })?.p }),
  loader: ({ params, deps }) => {
    const merchant = getMerchant(params.slug);
    if (!merchant) throw notFound();
    const locale = getLocale();
    const url = canonicalUrl(`/courses/${merchant.slug}`, locale);
    return {
      merchant,
      url,
      locale,
      // Untrusted: arrives in the query string. Capped here; /go sanitises
      // again before it reaches the database.
      profile: (deps.p ?? '').slice(0, 200),
      // Commercial terms expire. Say so on the page rather than quietly
      // serving a number that stopped being true three months ago.
      stale: daysSincePriceCheck(merchant, new Date()) > STALE_AFTER_DAYS,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { merchant, url } = loaderData;
    const title = `${merchant.name} — who it suits, and who it doesn't | ${envConfigs.app_name}`;
    return {
      meta: [
        { title },
        { name: 'description', content: merchant.bestFor },
        { property: 'og:title', content: title },
        { property: 'og:description', content: merchant.bestFor },
        { property: 'og:type', content: 'article' },
        { property: 'og:url', content: url },
        { property: 'og:image', content: ogImageUrl() },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      links: [{ rel: 'canonical', href: url }],
    };
  },
  component: CoursePage,
});
