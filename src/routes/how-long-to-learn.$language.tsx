import { MDXProvider } from '@mdx-js/react';
import { createFileRoute, notFound } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { EmailCapture } from '@/components/email-capture';
import { mdxComponents } from '@/components/mdx-components';
import {
  JsonLd,
  articleSchema,
  breadcrumbSchema,
  faqSchema,
} from '@/components/seo/json-ld';
import { MethodChart } from '@/components/method-chart';
import { CourseOptions } from '@/components/course-options';
import { Sources } from '@/components/sources';
import { AUTHOR, PUBLISHER } from '@/data/author';
import { BASELINE_SOURCE_IDS, listSources, noBaselineSourceIds } from '@/data/sources';
import { envConfigs } from '@/config';
import { absoluteUrl, ogImageUrl, canonicalUrl } from '@/lib/urls';
import { SCENARIO_SLUGS, loadScenario } from '@/content/scenarios';
import { Link } from '@/core/i18n/navigation';
import {
  DISPLAY_CATEGORY_LABELS,
  buildEstimateParams,
  estimate,
  getLanguage,
  listMethods,
  relatedLanguageFactor,
} from '@/lib/fsi';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * Scenario pages — the site's actual front door.
 *
 * `how long does it take to learn X` carries real search volume; the
 * calculator's own keywords do not. So the job here is to rank, answer the
 * question honestly in the first paragraph, and hand the reader to the tool.
 *
 * No affiliate links. These pages have to survive being posted to a
 * subreddit, and the calculator is the only thing they sell.
 */

/**
 * Minimum transfer a related language must offer before it earns a cross-link.
 * See the note in the loader.
 */
const MIN_CROSSLINK_REDUCTION = 0.1;

/**
 * Fixed inputs for the method chart, so it means the same thing on every
 * language page. B2 is deliberate — it is where the app-only ceiling bites.
 */
const CHART_TARGET = 'B2' as const;
const CHART_MINUTES = 60;
const CHART_DAYS = 5;

function ScenarioPage() {
  const { meta, locale, url, language, subscribed, path, related, methods, prefilled } =
    Route.useLoaderData();
  const Content = loadScenario(meta.slug, locale)?.default;
  const labels = language
    ? DISPLAY_CATEGORY_LABELS[language.tier]
    : null;
  const sourceIds = language ? BASELINE_SOURCE_IDS : noBaselineSourceIds(meta.slug);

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
          inLanguage: locale,
          citations: listSources(sourceIds).map((source) => source.url),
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
          <h1 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            {meta.title}
          </h1>

          {/* The direct answer, first and unmissable. AI Overviews lift the
              opening of an informational page; leading with the answer means
              what gets lifted is ours, with our attribution. */}
          <p className="mt-6 border-l-2 border-foreground/40 pl-5 text-lg leading-relaxed">
            {meta.shortAnswer}
          </p>

          {language && labels && (
            <dl className="mt-8 grid gap-x-8 gap-y-3 border-y border-border py-5 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">
                  {language.baselineKind === 'derived-from-official'
                    ? 'Derived NFATC baseline'
                    : 'NFATC baseline'}
                </dt>
                <dd className="mt-0.5">{language.baselineHours} class hours</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Difficulty band</dt>
                <dd className="mt-0.5 capitalize">
                  {language.tier.replace('-', ' ')}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">NFATC category</dt>
                <dd className="mt-0.5">
                  {labels.fourTier}
                  {labels.fourTier !== labels.fiveTier && (
                    <span className="text-muted-foreground">
                      {' · '}
                      {labels.fiveTier} legacy
                    </span>
                  )}
                </dd>
              </div>
            </dl>
          )}

          <div className="mt-8 text-[15px] leading-7">
            <MDXProvider components={mdxComponents}>
              {Content && <Content />}
            </MDXProvider>
          </div>

          {language && methods.length > 0 && (
            <section className="mt-12 border-t border-border pt-8">
              <h2 className="font-serif text-xl">
                How you study matters more than which language
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                The same target, the same hour a day, five different ways of
                spending it.
              </p>
              <MethodChart
                rows={methods}
                languageName={language.name}
                target={CHART_TARGET}
              />
              <a
                href={prefilled}
                className="inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                Run this for your own pace
              </a>
            </section>
          )}

          <EmailCapture
            fromPage={path}
            locale={locale}
            status={subscribed}
          />

          <section className="mt-12 border-t border-border pt-8">
            <h2 className="font-serif text-xl">Common questions</h2>
            <dl className="mt-4 space-y-5">
              {meta.faqs.map((faq) => (
                <div key={faq.question}>
                  <dt className="font-medium">{faq.question}</dt>
                  <dd className="mt-1 text-muted-foreground">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          {related.length > 0 && (
            <section className="mt-12 border-t border-border pt-8">
              <h2 className="font-serif text-xl">
                If you already speak one of these
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Our estimate applies a reduction for each, and each has its own
                write-up.
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`/how-long-to-learn/${r.slug}`}
                      className="font-medium underline underline-offset-4"
                    >
                      {r.name}
                    </Link>
                    <span className="text-muted-foreground">
                      {' '}
                      — cuts roughly {r.percent}% off
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Two clicks to a course page instead of four. Internal links
              only — the affiliate boundary is unchanged, and an unmodelled
              language has no matched merchants to show. */}
          {language && <CourseOptions languageCode={language.code} />}

          {/* A page without a modelled language has no NFATC baseline to cite.
              Citing NFATC there would be worse than citing nothing — it would
              imply a figure that does not exist. */}
          <Sources
            ids={sourceIds}
            intro={
              language
                ? 'Where the baseline figure on this page comes from. Everything applied on top of it is our own estimate.'
                : 'NFATC publishes no figure for this language. These are the frameworks that do exist, and the evidence that no hour standard does.'
            }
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

export const Route = createFileRoute('/how-long-to-learn/$language')({
  loaderDeps: ({ search }) => ({
    subscribed: (search as { subscribed?: string })?.subscribed,
  }),
  loader: ({ params, deps }) => {
    const locale = getLocale();
    const mod = loadScenario(params.language, locale);
    if (!mod) throw notFound();
    const path = `/how-long-to-learn/${mod.meta.slug}`;
    // Cross-links derived from the model rather than hand-maintained: any
    // language that earns a *meaningful* reduction towards this one and has
    // its own write-up. The prose already discusses these relationships —
    // this makes them clickable and keeps them in sync when the transfer
    // table changes.
    //
    // The threshold matters. Without it German shows five links at 8%, which
    // is what bare same-family membership is worth (Indo-European Russian to
    // Indo-European German). True, and not a reason to read another page.
    // Cutting at 10% keeps shared branch (30%), the typological pairs (25%
    // and 12%) and shared script (15%), and drops family-only.
    const target = getLanguage(mod.meta.languageCode);
    const related = target
      ? SCENARIO_SLUGS.map((slug) => {
          if (slug === mod.meta.slug) return null;
          const other = loadScenario(slug, locale);
          const otherLang = other && getLanguage(other.meta.languageCode);
          if (!other || !otherLang) return null;
          const factor = relatedLanguageFactor([otherLang], target);
          if (1 - factor < MIN_CROSSLINK_REDUCTION) return null;
          return {
            slug,
            name: otherLang.name,
            percent: Math.round((1 - factor) * 100),
          };
        })
          .filter((r): r is NonNullable<typeof r> => r !== null)
          .sort((a, b) => b.percent - a.percent)
      : [];

    // Method comparison at a fixed target, so the chart is comparable across
    // languages. B2 rather than B1 on purpose: it is the level where the
    // app-only ceiling actually bites, and a chart where every bar arrives
    // hides the most useful thing the model knows.
    const methods = target
      ? listMethods().map((m) => {
          const r = estimate({
            languageCode: mod.meta.languageCode,
            knownLanguageCodes: [],
            targetLevel: CHART_TARGET,
            method: m.method,
            minutesPerDay: CHART_MINUTES,
            daysPerWeek: CHART_DAYS,
          });
          return {
            method: m.method,
            label: m.label,
            hours: r.totalHours,
            reachable: r.reachable,
            ceiling: r.ceiling,
          };
        })
      : [];

    // Deep link into the calculator with this language already chosen. The
    // keyword research found "can I learn X in 3 months" is a calculator
    // query, not a content one — this is how a content page answers it
    // without spawning a page per combination.
    const prefilled = `/results?${buildEstimateParams({
      languageCode: mod.meta.languageCode,
      knownLanguageCodes: [],
      targetLevel: CHART_TARGET,
      method: 'tutor',
      minutesPerDay: CHART_MINUTES,
      daysPerWeek: CHART_DAYS,
    }).toString()}`;

    return {
      meta: mod.meta,
      locale,
      path,
      related,
      methods,
      prefilled,
      // Only ever one of a known set of flags — never rendered as markup.
      subscribed: deps.subscribed?.slice(0, 20),
      language: getLanguage(mod.meta.languageCode) ?? null,
      url: canonicalUrl(path, locale),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { meta, url } = loaderData;
    const title = `${meta.title} | ${envConfigs.app_name}`;
    return {
      meta: [
        { title },
        { name: 'description', content: meta.description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: meta.description },
        { property: 'og:type', content: 'article' },
        { property: 'og:url', content: url },
        {
          property: 'og:image',
          content: ogImageUrl(meta.ogImage),
        },
        { name: 'twitter:card', content: 'summary_large_image' },
        // Drafts render so they can be reviewed, but never get indexed.
        ...(meta.draft
          ? [{ name: 'robots', content: 'noindex, nofollow' }]
          : []),
      ],
      links: [{ rel: 'canonical', href: url }],
    };
  },
  component: ScenarioPage,
});
