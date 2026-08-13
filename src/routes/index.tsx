import { createFileRoute } from '@tanstack/react-router';
import { Header } from "@/blocks/header";
import { Hero } from "@/blocks/hero";
import { ThesisChart } from "@/blocks/thesis-chart";
import { Features } from "@/blocks/features";
import { FAQ } from "@/blocks/faq";
import { Scenarios } from "@/blocks/scenarios";
import { CTA } from "@/blocks/cta";
import { Footer } from "@/blocks/footer";
import { JsonLd, websiteSchema } from "@/components/seo/json-ld";
import { envConfigs } from "@/config";
import { AUTHOR, PUBLISHER } from "@/data/author";
import { absoluteUrl, alternateLinks, asLocale, ogImageUrl, canonicalUrl } from "@/lib/urls";
import { m } from "@/paraglide/messages.js";
import { getLocale, locales } from "@/paraglide/runtime.js";

/**
 * Default landing page — demo content. Rewrite this file (and the blocks in
 * src/blocks/) for your project. The primitives in src/components/ stay.
 * See /quick-start or /clone-website to automate the rewrite.
 */
function HomePage() {
  const { locale } = Route.useLoaderData();
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <JsonLd
        data={websiteSchema({
          name: envConfigs.app_name,
          description: m['landing.hero.subheadline'](),
          url: envConfigs.app_url,
          authorName: AUTHOR.name,
          authorUrl: `${envConfigs.app_url}${AUTHOR.url}`,
          authorId: `${envConfigs.app_url}${AUTHOR.id}`,
          publisherName: PUBLISHER.name,
          publisherUrl: envConfigs.app_url,
          publisherId: `${envConfigs.app_url}${PUBLISHER.id}`,
          inLanguage: locale,
        })}
      />
      <Header />
      <main>
        <Hero />
        {/* The thesis, immediately after the promise. A visitor who scrolls
            once should see the evidence, not another paragraph about it. */}
        <ThesisChart locale={locale} />
        <Features />
        <Scenarios />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}

export const Route = createFileRoute('/')({
  loader: async () => {
    const locale = getLocale();
    return { locale };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? 'en';
    const urlFor = (loc: string) =>
      canonicalUrl('/', loc);
    const description = m['landing.hero.subheadline'](
      {},
      { locale: asLocale(locale) }
    );
    // The homepage shipped with no title tag at all, so it inherited the bare
    // app name from the root — the most linked page on the site saying
    // nothing about what it is. It also had no OG tags, so every share fell
    // back to whatever the platform scraped.
    const title = `${m['landing.hero.headline']({}, { locale: asLocale(locale) })} | ${envConfigs.app_name}`;
    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: urlFor(locale) },
        { property: 'og:image', content: ogImageUrl() },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      links: [
        { rel: 'canonical', href: urlFor(locale) },
        // The landing copy comes from the message catalogue, so this page
        // genuinely exists in both languages — one of only three that do.
        ...alternateLinks('/'),
        { rel: 'alternate', hrefLang: 'x-default', href: urlFor('en') },
      ],
    };
  },
  component: HomePage,
});
