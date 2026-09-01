import { createFileRoute } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { JsonLd, breadcrumbSchema } from '@/components/seo/json-ld';
import { envConfigs } from '@/config';
import { Link } from '@/core/i18n/navigation';
import { liveTools, toolHref, upcomingTools } from '@/data/tools';
import { absoluteUrl, canonicalUrl, ogImageUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * The tools hub.
 *
 * Also the honest roadmap: tools that are planned or blocked are listed with
 * the reason. That is unusual and deliberate — a site arguing that other
 * people publish numbers they cannot source should be visible about what it
 * has not built and why, and "blocked on a citable source" is the most
 * on-brand sentence this project can print.
 */

function ToolsIndexPage() {
  const { url } = Route.useLoaderData();
  const live = liveTools();
  const upcoming = upcomingTools();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Home', url: envConfigs.app_url },
          { name: 'Tools', url },
        ])}
      />
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-[68ch]">
          <h1 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            Tools
          </h1>
          <p className="mt-4 text-muted-foreground">
            Each one answers a different question from the same model — current
            NFATC programme baselines, printed for Categories II–IV and derived
            transparently from listed weeks for Category I, then adjusted for
            level, method, and what you already speak. All of them will tell you
            when the answer is no.
          </p>

          <div className="mt-10 space-y-8 border-t border-border pt-8">
            {live.map((tool) => (
              <article key={tool.slug}>
                <h2 className="font-serif text-xl font-normal">
                  <Link
                    href={toolHref(tool)}
                    className="underline underline-offset-4"
                  >
                    {tool.name}
                  </Link>
                </h2>
                <p className="mt-1 text-sm italic text-muted-foreground">
                  “{tool.question}”
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {tool.summary}
                </p>
              </article>
            ))}
          </div>

          {upcoming.length > 0 && (
            <section className="mt-16 border-t border-border pt-8">
              <h2 className="font-serif text-2xl font-normal tracking-tight">
                Not built yet
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Listed with the reason, including the ones held up because no
                source exists for the numbers they would need. A tool that
                guesses is worse than a tool that is missing.
              </p>
              <ul className="mt-6 space-y-5">
                {upcoming.map((tool) => (
                  <li key={tool.slug} className="text-sm">
                    <span className="font-medium text-foreground">
                      {tool.name}
                    </span>
                    <span className="text-muted-foreground">
                      {' '}
                      — {tool.summary}
                    </span>
                    {tool.blockedOn && (
                      <p className="mt-1 text-muted-foreground">
                        <span className="font-medium">Blocked:</span>{' '}
                        {tool.blockedOn}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export const Route = createFileRoute('/tools/')({
  loader: () => {
    const locale = getLocale();
    return { locale, url: canonicalUrl('/tools', locale) };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? 'en';
    const url = canonicalUrl('/tools', locale);
    const title = `Language learning calculators and tools | ${envConfigs.app_name}`;
    const description =
      'Free planning tools built on current NFATC programme baselines, transparent Category I derivations and disclosed assumptions for level, method and language transfer.';
    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: url },
        { property: 'og:image', content: ogImageUrl() },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      links: [{ rel: 'canonical', href: url }],
    };
  },
  component: ToolsIndexPage,
});
