import { createFileRoute } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { JsonLd, breadcrumbSchema } from '@/components/seo/json-ld';
import { envConfigs } from '@/config';
import { absoluteUrl, ogImageUrl, canonicalUrl } from '@/lib/urls';
import { Link } from '@/core/i18n/navigation';
import { describePrice, listMerchants } from '@/data/merchants';
import { getMethodProfile } from '@/lib/fsi';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * Index of merchant pages.
 *
 * This exists because the BreadcrumbList schema on /courses/$slug names
 * /courses as its parent, and a breadcrumb item pointing at a 404 is a
 * structured-data error Google will flag. It earns its place regardless — a
 * browsable list of what we cover, with the free options marked, is the
 * honest version of a "best X" page.
 *
 * No affiliate links here. Outbound links live on the individual pages,
 * where the disclosure sits above them.
 */

function CoursesIndexPage() {
  const { url } = Route.useLoaderData();
  const merchants = listMerchants();
  const free = merchants.filter((m) => m.commission.type === 'none');
  const paid = merchants.filter((m) => m.commission.type !== 'none');

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Home', url: envConfigs.app_url },
          { name: 'Courses', url },
        ])}
      />
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-[68ch]">
          <h1 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            What we cover
          </h1>
          <p className="mt-4 text-muted-foreground">
            Every course and tool the calculator can recommend, with what each
            one is wrong for. We earn a commission on some of them and nothing
            at all on others, and both are listed the same way.
          </p>

          <Group title="Paid" merchants={paid} />
          <Group title="Free" merchants={free} note="We earn nothing on these." />

          <p className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
            Not sure which applies to you?{' '}
            <Link href="/calculator" className="underline underline-offset-4">
              Work out what your target actually takes
            </Link>{' '}
            and the shortlist comes with it.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Group({
  title,
  merchants,
  note,
}: {
  title: string;
  merchants: ReturnType<typeof listMerchants>;
  note?: string;
}) {
  if (!merchants.length) return null;
  return (
    <section className="mt-10 border-t border-border pt-8">
      <h2 className="font-serif text-xl">{title}</h2>
      {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
      <ul className="mt-5 space-y-5">
        {merchants.map((m) => (
          <li key={m.slug} className="border-b border-border pb-5 last:border-0">
            <Link
              href={`/courses/${m.slug}`}
              className="font-medium underline underline-offset-4"
            >
              {m.name}
            </Link>
            <p className="mt-1 text-sm text-muted-foreground">{m.bestFor}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {m.methods.map((x) => getMethodProfile(x).label).join(', ')} ·
              supports up to {m.supportsUpTo} ·{' '}
              {describePrice(m.pricing).toLowerCase()}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export const Route = createFileRoute('/courses/')({
  loader: () => {
    const locale = getLocale();
    return {
      locale,
      url: canonicalUrl('/courses', locale),
    };
  },
  head: ({ loaderData }) => {
    const url = loaderData?.url ?? `${envConfigs.app_url}/courses`;
    const title = `Language courses we cover | ${envConfigs.app_name}`;
    const description =
      'Every course and tool our calculator can recommend, including the free ones we earn nothing from, with what each is wrong for.';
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
  component: CoursesIndexPage,
});
