import { MDXProvider } from '@mdx-js/react';
import { createFileRoute, notFound } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { LevelTable } from '@/components/level-table';
import { mdxComponents } from '@/components/mdx-components';
import {
  JsonLd,
  articleSchema,
  breadcrumbSchema,
  faqSchema,
} from '@/components/seo/json-ld';
import { Sources } from '@/components/sources';
import { AUTHOR, PUBLISHER } from '@/data/author';
import { LEVEL_SOURCE_IDS, listSources } from '@/data/sources';
import { envConfigs } from '@/config';
import { ogImageUrl, canonicalUrl } from '@/lib/urls';
import { loadLevelPage, resolveLevelPage } from '@/content/levels';
import { Link } from '@/core/i18n/navigation';
import { getLanguage } from '@/lib/fsi';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * Level pages — "what are the Spanish proficiency levels".
 *
 * A different question from the scenario pages, which answer "how long does
 * it take". Both touch hours, so the split has to be kept honest: this page is
 * about what the six levels are and what each costs; the scenario page is
 * about total time and method. If the two ever read 80% the same they should
 * be one page, which is this project's own test.
 *
 * No affiliate links, same as every other content page. The table is the
 * product: every competing version of it is unsourced, and ours says which
 * part is measured and which part is our estimate.
 *
 * See src/content/levels/index.ts for why this cluster exists at all — the
 * keyword data that said it was dead could not see it.
 */

function LevelPage() {
  const { meta, contentLocale, url, language } = Route.useLoaderData();
  const Content = loadLevelPage(meta.slug, contentLocale)?.default;

  // Bound here rather than in mdxComponents: the table needs this page's
  // language, and a globally registered component has no way to receive it.
  const components = {
    ...mdxComponents,
    LevelTable: () => (language ? <LevelTable language={language} /> : null),
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd data={faqSchema(meta.faqs)} />
      <JsonLd
        data={articleSchema({
          headline: meta.title,
          description: meta.description,
          url,
          datePublished: meta.updated_at,
          dateModified: meta.updated_at,
          authorName: AUTHOR.name,
          authorUrl: `${envConfigs.app_url}${AUTHOR.url}`,
          authorId: `${envConfigs.app_url}${AUTHOR.id}`,
          image: ogImageUrl(meta.ogImage),
          publisherName: PUBLISHER.name,
          publisherUrl: envConfigs.app_url,
          publisherId: `${envConfigs.app_url}${PUBLISHER.id}`,
          publisherLogo: `${envConfigs.app_url}${PUBLISHER.logo}`,
          inLanguage: contentLocale,
          citations: listSources(LEVEL_SOURCE_IDS).map((s) => s.url),
        })}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Home', url: envConfigs.app_url },
          { name: meta.title, url },
        ])}
      />
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <article className="mx-auto max-w-[68ch]">
          {/* noindex alone is invisible to the person doing the reviewing.
              A draft that looks published gets signed off by accident. */}
          {meta.draft && (
            <p className="mb-8 rounded-lg border border-foreground/30 bg-foreground/[0.03] px-4 py-3 text-sm">
              <strong>Draft — not reviewed.</strong> Reachable at this URL for
              checking, kept out of the sitemap and search. Figures and sources
              in it have not been signed off.
            </p>
          )}

          <h1 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            {meta.title}
          </h1>

          {/* The direct answer first, for the same reason as the scenario
              pages: what an AI summary lifts should be ours. */}
          <p className="mt-6 border-l-2 border-foreground/40 pl-5 text-lg leading-relaxed">
            {meta.shortAnswer}
          </p>

          <div className="mt-8 text-[15px] leading-7">
            <MDXProvider components={components}>
              {Content && <Content />}
            </MDXProvider>
          </div>

          <section className="mt-12 border-t border-border pt-8">
            <h2 className="font-serif text-xl">Common questions</h2>
            <dl className="mt-4 space-y-5 text-sm">
              {meta.faqs.map((faq) => (
                <div key={faq.question}>
                  <dt className="font-medium">{faq.question}</dt>
                  <dd className="mt-1 text-muted-foreground">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          <Sources
            ids={LEVEL_SOURCE_IDS}
            intro="Where the baseline figure comes from, and the exam-board bands whose curve shape we borrow. Everything applied on top of them is our own estimate."
          />

          <p className="mt-12 border-t border-border pt-6 text-sm text-muted-foreground">
            By{' '}
            <Link href="/about" className="underline underline-offset-4">
              {AUTHOR.name}
            </Link>
            . {AUTHOR.bio} Last reviewed {meta.updated_at}.{' '}
            <Link href="/how-we-test" className="underline underline-offset-4">
              How we work these numbers out
            </Link>
            , including which coefficients are our own estimates.
          </p>
        </article>
      </main>
      <Footer />
    </div>
  );
}

export const Route = createFileRoute('/language-levels/$language')({
  loader: ({ params }) => {
    const requestedLocale = getLocale();
    const resolved = resolveLevelPage(params.language, requestedLocale);
    if (!resolved) throw notFound();
    const path = `/language-levels/${resolved.mod.meta.slug}`;
    return {
      meta: resolved.mod.meta,
      contentLocale: resolved.locale,
      path,
      language: getLanguage(resolved.mod.meta.languageCode) ?? null,
      url: canonicalUrl(path, resolved.locale),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { meta, url } = loaderData;
    const title = `${meta.seo_title ?? meta.title} | ${envConfigs.app_name}`;
    const description = meta.seo_description ?? meta.description;
    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:type', content: 'article' },
        { property: 'og:url', content: url },
        { property: 'og:image', content: ogImageUrl(meta.ogImage) },
        { name: 'twitter:card', content: 'summary_large_image' },
        ...(meta.draft
          ? [{ name: 'robots', content: 'noindex, nofollow' }]
          : []),
      ],
      links: [{ rel: 'canonical', href: url }],
    };
  },
  component: LevelPage,
});
