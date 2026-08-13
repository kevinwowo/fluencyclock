import { createFileRoute } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { JsonLd } from '@/components/seo/json-ld';
import { envConfigs } from '@/config';
import { Link } from '@/core/i18n/navigation';
import { publishedScenarios } from '@/content/scenarios';
import { AUTHOR, PUBLISHER } from '@/data/author';
import { freeMerchants, listMerchants } from '@/data/merchants';
import { SOURCES } from '@/data/sources';
import { liveTools } from '@/data/tools';
import { TIER_HOURS, listLanguages } from '@/lib/fsi';
import { absoluteUrl, ogImageUrl, canonicalUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * Who is behind this, and how it makes money.
 *
 * Required by docs/SEO.md for E-E-A-T, but it earns its place regardless: a
 * site that publishes numbers has to say who is publishing them.
 *
 * The named author must remain a real, reachable person. Do not add credentials
 * or expertise that cannot be verified.
 */

/**
 * The hours the model gives for the hardest band, used in the author note.
 * Computed rather than typed so the page cannot quote a figure the model has
 * stopped producing.
 */
const HARDEST_HOURS = TIER_HOURS['super-hard'];

function AboutPage() {
  const {
    url,
    merchantCount,
    freeCount,
    sourceCount,
    languageCount,
    scenarioCount,
    toolCount,
  } = Route.useLoaderData();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Organization',
              '@id': `${envConfigs.app_url}${PUBLISHER.id}`,
              name: PUBLISHER.name,
              url: envConfigs.app_url,
              logo: `${envConfigs.app_url}${PUBLISHER.logo}`,
              founder: { '@id': `${envConfigs.app_url}${AUTHOR.id}` },
              description:
                'A free calculator estimating how long a language takes, built on published FSI class-hour data.',
            },
            {
              '@type': 'Person',
              '@id': `${envConfigs.app_url}${AUTHOR.id}`,
              name: AUTHOR.name,
              url: `${envConfigs.app_url}${AUTHOR.url}`,
              jobTitle: AUTHOR.role,
              worksFor: { '@id': `${envConfigs.app_url}${PUBLISHER.id}` },
            },
          ],
        }}
      />
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-[68ch]">
          <h1 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            About
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            Most answers to "how long does it take to learn a language" are a
            number with no working shown. This site publishes the working.
          </p>

          <Section title="What this is">
            <p>
              A free calculator built on the US Foreign Service Institute's
              published class-hour figures, adjusted for the level you actually
              want, the languages you already speak, and how you really plan to
              study. It has no account, no paywall, and no upsell.
            </p>
            <p>
              It will sometimes tell you your plan cannot reach your target at
              all. That is the most useful thing it does, and it is why the
              model has a ceiling per study method rather than only a
              multiplier.
            </p>
          </Section>

          <Section title="How it makes money">
            <p>
              Affiliate commissions on {merchantCount - freeCount} of the{' '}
              {merchantCount} courses and tools we cover. Every page carrying
              such a link says so at the top, above the link, not in the footer.
            </p>
            <p>
              Three things follow from that, and they are enforced in code
              rather than promised:
            </p>
            <ul className="ml-5 list-disc space-y-2">
              <li>
                The calculator and its results carry{' '}
                <strong className="text-foreground">no affiliate links</strong>.
                Outbound links live only on course and comparison pages.
              </li>
              <li>
                The matching rules never read commission rates. An automated
                test rewrites every payout in our catalogue to $999 and to $1
                and fails the build unless the recommendations come out
                identical.
              </li>
              <li>
                Every shortlist includes at least one option that pays us
                nothing — currently {freeCount} of them.
              </li>
            </ul>
          </Section>

          <Section title="What we do not do">
            <p>
              We do not publish star ratings. We have not run these courses
              side by side for months, and inventing a score to win a rich
              snippet would be exactly the fabrication this site exists to
              argue against.
            </p>
            <p>
              We do not present estimates as research. One number here is
              published by the State Department; the four coefficients applied
              on top of it are our own judgement, and{' '}
              <Link href="/how-we-test" className="underline underline-offset-4">
                each one is written up with its reasoning
              </Link>
              .
            </p>
          </Section>

          <Section title="Who writes it">
            <p>
              Kevin Fan. This is a one-person project — the model, the code,
              and every page on it.
            </p>
            <p>
              I am a native Mandarin speaker, which is why Chinese was the
              first language written up here rather than the obvious
              high-traffic choice. Most English-language writing about learning
              Chinese repeats the same three claims about tones and characters;
              I can at least tell you which of them survive contact with the
              language.
            </p>
            <p>
              <strong className="text-foreground">
                I have studied one language seriously: English.
              </strong>{' '}
              Not a list, and I am not going to pad one. What that is worth
              here is specific: Mandarin and English sit in each other's most
              expensive band, sharing no vocabulary, no script and no grammar
              to lean on. It is the same shape of project this calculator
              prices at {HARDEST_HOURS.toLocaleString()} hours, and I did it
              from the far side.
            </p>
            <p>
              So I have not sampled thirty languages, and I have spent the kind
              of hours the model estimates — which is a different and, for this
              purpose, more useful thing. I know which parts of an estimate
              feel wrong from the inside: that the writing system is the small
              part, that the plateau arrives on schedule, that the gap between
              reading comfortably and following two people talking is much
              wider than an hour figure suggests.
            </p>
            <p>
              You can judge the result without taking my word for it. You are
              reading it.
            </p>
          </Section>

          <Section title="How to check any of this">
            <p>
              The claims above are meant to be verifiable rather than believed,
              so here is where to look:
            </p>
            <ul className="ml-5 list-disc space-y-2">
              <li>
                <strong className="text-foreground">
                  Every citation has been fetched.
                </strong>{' '}
                {sourceCount} sources, each recorded with the date its URL was
                last confirmed to load. A source that returns 403 to an
                automated request but works in a browser is marked as such
                rather than quietly dropped.
              </li>
              <li>
                <strong className="text-foreground">
                  Every constant carries its provenance.
                </strong>{' '}
                The {languageCount} language baselines, the level factors and
                the method coefficients each record where they came from, how
                confident we are, and — where the underlying frameworks
                disagree — what the dispute is.
              </li>
              <li>
                <strong className="text-foreground">
                  The rules are enforced by tests, not by intention.
                </strong>{' '}
                Commission-blindness, the free-option guarantee, the absence of
                affiliate links on the calculator, and the requirement that
                every published hour figure matches the model — all of them
                fail the build when broken.
              </li>
              <li>
                <strong className="text-foreground">
                  Nothing is bulk-generated.
                </strong>{' '}
                {scenarioCount} language write-ups and {toolCount} tools, each
                with content specific to it. A test rejects a page whose
                questions repeat another page's.
              </li>
            </ul>
          </Section>

          <Section title="What we have got wrong">
            <p>
              Four errors have shipped here so far, and three of them passed a
              full green test suite. The calculator once returned 1,782 hours
              for elementary Chinese. A $260 course once displayed as "Free"
              and was recommended to people with no budget. A citation once
              pointed at a page that had never existed.
            </p>
            <p>
              <Link
                href="/blog/where-this-model-is-wrong"
                className="underline underline-offset-4"
              >
                All four are written up
              </Link>{' '}
              with what produced them and what changed. A site that traces
              other people's unsourced numbers does not get to hide its own
              mistakes, and the errors are more informative about how much to
              trust the rest than any assurance would be.
            </p>
          </Section>

          <Section title="What one person cannot do">
            <p>
              This is a one-person project and that has limits worth stating
              plainly. Nobody here has taught these languages professionally.
              No course has been run side by side against another for a month.
              The coefficients on top of the FSI baseline are considered
              judgements, not measurements, and a specialist would improve
              several of them.
            </p>
            <p>
              What a small project can do instead is show its working
              completely and correct quickly. That is the trade being made, and
              it is the honest reason there are no star ratings here.
            </p>
          </Section>

          <Section title="Corrections">
            <p>
              If a figure here is wrong, or a source has moved, we want to know.
              Commercial terms in particular expire — every merchant record
              carries the date it was last checked, and anything over ninety
              days old is flagged on the page as unverified.
            </p>
            <p>
              <strong className="text-foreground">
                <a
                  href={`mailto:${AUTHOR.email}`}
                  className="underline underline-offset-4"
                >
                  {AUTHOR.email}
                </a>
              </strong>{' '}
              — corrections, and the address the privacy policy points at for
              seeing or deleting anything held about you. It is one person's
              inbox, so a reply may take a few days; a request is acted on
              whether or not it gets a reply first.
            </p>
          </Section>

          <p className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
            <Link href="/calculator" className="underline underline-offset-4">
              Try the calculator
            </Link>
            {' · '}
            <Link href="/how-we-test" className="underline underline-offset-4">
              How we work it out
            </Link>
            {' · '}
            <Link href="/courses" className="underline underline-offset-4">
              What we cover
            </Link>
          </p>
          <p className="mt-2 break-all text-xs text-muted-foreground">{url}</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10 border-t border-border pt-8">
      <h2 className="font-serif text-xl">{title}</h2>
      <div className="mt-3 space-y-3 text-muted-foreground">{children}</div>
    </section>
  );
}

export const Route = createFileRoute('/about')({
  loader: () => {
    const locale = getLocale();
    return {
      locale,
      url: canonicalUrl('/about', locale),
      merchantCount: listMerchants().length,
      freeCount: freeMerchants().length,
      // Computed rather than typed, so the page cannot claim a number the
      // codebase has stopped supporting. An About page on this site arguing
      // for verifiability while hardcoding its own statistics would be the
      // exact failure it complains about elsewhere.
      sourceCount: Object.keys(SOURCES).length,
      languageCount: listLanguages().length,
      scenarioCount: publishedScenarios().length,
      toolCount: liveTools().length,
    };
  },
  head: ({ loaderData }) => {
    const url = loaderData?.url ?? `${envConfigs.app_url}/about`;
    const title = `About | ${envConfigs.app_name}`;
    const description =
      'Who publishes these numbers, how the site makes money, and what it deliberately does not do.';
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
  component: AboutPage,
});
