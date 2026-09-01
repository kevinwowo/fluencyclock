import { createFileRoute } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { JsonLd, faqSchema } from '@/components/seo/json-ld';
import { Sources } from '@/components/sources';
import { AUTHOR } from '@/data/author';
import { MODEL_SOURCE_IDS } from '@/data/sources';
import { envConfigs } from '@/config';
import { absoluteUrl, ogImageUrl, canonicalUrl } from '@/lib/urls';
import { Link } from '@/core/i18n/navigation';
import {
  DISPLAY_CATEGORY_LABELS,
  FSI_BASELINE_CEFR_PROVENANCE,
  FSI_MODEL,
  HSK_TO_CEFR_PROVENANCE,
  METHOD_PROFILES,
  RELATED_LANGUAGE_PROVENANCE,
  TARGET_LEVEL_FACTOR,
  TARGET_LEVEL_FACTOR_PROVENANCE,
  TIER_HOUR_RANGES,
  listMethods,
} from '@/lib/fsi';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * The methodology page.
 *
 * This is the page that earns the right to publish numbers. Every coefficient
 * the calculator applies is listed here with its provenance, and the estimated
 * ones are labelled estimated. Competing pages pick one FSI numbering scheme,
 * state a disputed HSK/CEFR mapping as fact, and show no coefficients at all —
 * being straight about all three is the differentiation.
 */

const FAQS = [
  {
    question: 'Are FSI hours the same as app hours?',
    answer:
      'No. The current NFATC page describes a typical week as 23 class hours plus 17 hours of self-study. An app is a different activity; this calculator applies an explicitly estimated method coefficient, which reaches roughly two to three times the intensive-class baseline at higher levels.',
  },
  {
    question: 'Does FSI use four categories or five?',
    answer:
      'The current NFATC page uses four categories and targets an integrated ILR 3 in speaking and listening. Older and community tables often use five categories, older hour values, and an S-3/R-3 endpoint. They are useful historical context but are not interchangeable datasets; model v2 labels the five-category form as legacy.',
  },
  {
    question: 'Is there an official HSK to CEFR mapping?',
    answer:
      'No. Hanban has claimed a one-to-one equivalence between HSK levels and CEFR levels, and that claim has been rejected by CEFR bodies and contested by the German and French associations of Chinese-language teachers, who place old HSK 6 nearer B2 or C1 than C2. This site maps deliberately low, because mapping high would make our own time estimates look better than they are.',
  },
  {
    question: 'Can an app alone get me to C1?',
    answer:
      'This planning model says no. Apps are recognition-heavy: you select correct answers far more often than you produce language under pressure, and nothing corrects errors as they form. The B1 ceiling is our conservative modelling judgement, not a limit established by the NFATC source. The calculator says so rather than showing a large hour count that implies the method is merely slow.',
  },
];

function HowWeTestPage() {
  const { url } = Route.useLoaderData();
  const methods = listMethods();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd data={faqSchema(FAQS)} />
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-[68ch]">
          <h1 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            How we work it out
          </h1>
          <p className="mt-4 text-muted-foreground">
            Every number the calculator shows starts with one source-backed
            programme baseline and four coefficients. Categories II–IV are
            printed as hours; Category I is transparently derived from the
            page's weeks and typical class week. The coefficients are our
            estimates, and this page says so rather than dressing them up as
            research.
          </p>

          <Section title="1. The baseline — source-backed, with derivation shown">
            <p>
              The current US National Foreign Affairs Training Center page
              publishes timelines to an integrated ILR 3 in Speaking and
              Listening. Model <code>{FSI_MODEL.version}</code> uses that
              endpoint and was verified {FSI_MODEL.fetchedAt}.
            </p>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 font-medium">Group</th>
                  <th className="py-2 font-medium">Current</th>
                  <th className="py-2 font-medium">Legacy label</th>
                  <th className="py-2 text-right font-medium">Hours</th>
                </tr>
              </thead>
              <tbody>
                {(
                  ['similar', 'moderate', 'hard', 'super-hard'] as const
                ).map((tier) => (
                  <tr key={tier} className="border-b border-border last:border-0">
                    <td className="py-2 capitalize">{tier.replace('-', ' ')}</td>
                    <td className="py-2 text-muted-foreground">
                      {DISPLAY_CATEGORY_LABELS[tier].fourTier}
                    </td>
                    <td className="py-2 text-muted-foreground">
                      {DISPLAY_CATEGORY_LABELS[tier].fiveTier}
                    </td>
                    <td className="py-2 text-right tabular-nums">
                      {TIER_HOUR_RANGES[tier].min ===
                      TIER_HOUR_RANGES[tier].max
                        ? TIER_HOUR_RANGES[tier].min.toLocaleString()
                        : `${TIER_HOUR_RANGES[tier].min.toLocaleString()}–${TIER_HOUR_RANGES[
                            tier
                          ].max.toLocaleString()}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-sm text-muted-foreground">
              Category I is a real range: the current page lists French and
              Spanish at 30 weeks and seven other languages at 24. Their 690 and
              552 values are 30×23 and 24×23 from the page's typical class week.
              Categories II–IV print 828, 1,012 and 2,200 directly.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              A typical week also includes 17 hours of self-study. The model
              anchors its method comparisons to source-backed class-contact hours
              and does not silently add those homework hours to every method.
              Category IV is preserved at the page's explicit 2,200 even though
              88×23 would be 2,024. {FSI_MODEL.note}
            </p>
          </Section>

          <Section title="2. Which CEFR level you actually want — estimated">
            <p>
              The current NFATC page publishes timelines to one endpoint. Most
              people are not aiming at it. We scale the baseline using the
              shape of the published Cambridge guided-learning-hour bands,
              normalised against C1.
            </p>
            <ul className="mt-3 grid grid-cols-3 gap-2 text-sm sm:grid-cols-6">
              {Object.entries(TARGET_LEVEL_FACTOR).map(([level, factor]) => (
                <li
                  key={level}
                  className="rounded border border-border px-2 py-1.5 text-center"
                >
                  <div className="font-medium">{level}</div>
                  <div className="text-muted-foreground">×{factor}</div>
                </li>
              ))}
            </ul>
            <Provenance note={TARGET_LEVEL_FACTOR_PROVENANCE.basis} />
            <p className="mt-3 text-sm text-muted-foreground">
              This rests on treating NFATC's integrated oral endpoint as roughly
              C1 solely for the planning curve.{' '}
              {FSI_BASELINE_CEFR_PROVENANCE.dispute}
            </p>
          </Section>

          <Section title="3. How you study — estimated, and level-dependent">
            <p>
              The model assumes a single multiplier per method would misprice
              both ends. Recognition-heavy app study gets a widening estimated
              penalty because it supplies less spontaneous production and
              correction; the immersion assumption runs the other way. These
              curves are judgement calls, not findings from the NFATC page.
            </p>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 font-medium">Method</th>
                  <th className="py-2 text-right font-medium">At A1</th>
                  <th className="py-2 text-right font-medium">At C1</th>
                  <th className="py-2 text-right font-medium">Ceiling</th>
                </tr>
              </thead>
              <tbody>
                {methods.map((m) => (
                  <tr
                    key={m.method}
                    className="border-b border-border last:border-0"
                  >
                    <td className="py-2">{m.label}</td>
                    <td className="py-2 text-right tabular-nums">
                      ×{m.factorLow}
                    </td>
                    <td className="py-2 text-right tabular-nums">
                      ×{m.factorHigh}
                    </td>
                    <td className="py-2 text-right">{m.ceiling}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Provenance
              note={
                'Reasoned from what each method provides — corrective feedback, forced output, unpredictable input — relative to the intensive programme context the NFATC timelines describe. No published research assigns coefficients to these categories.'
              }
            />
            <p className="mt-3 text-sm text-muted-foreground">
              The ceiling column matters more than the multipliers. When your
              target sits above your method's ceiling, the calculator says so
              instead of quoting a very large number of hours.{' '}
              {METHOD_PROFILES['app-only'].note}
            </p>
          </Section>

          <Section title="4. Languages you already speak — estimated">
            <p>
              Empirical third-language studies document cross-linguistic
              influence, including effects of structural similarity. They do
              not publish transferable hours-saved coefficients for our
              language pairs, so every discount here is an explicit model
              assumption and the combined reduction is capped.
            </p>
            <Provenance note={RELATED_LANGUAGE_PROVENANCE.basis} />
          </Section>

          <Section title="5. HSK, for Chinese">
            <p>{HSK_TO_CEFR_PROVENANCE.dispute}</p>
            <p className="mt-3">
              We map low. Telling you HSK 6 is C2 would shorten every estimate
              on this site, which is precisely why we do not.
            </p>
          </Section>

          <Section title="What this cannot tell you">
            <p>
              Nothing here predicts <em>your</em> outcome. It is a planning
              figure built from a published or transparently derived programme
              baseline and four judgement calls,
              and individual variation swamps all of it. Treat a result as an
              order of magnitude, not a date.
            </p>
            <p className="mt-3">
              We also do not test these courses at scale, which is why you will
              not find star ratings anywhere on this site.
            </p>
          </Section>

          <Sources
            ids={MODEL_SOURCE_IDS}
            intro="Everything the model rests on: current training timelines and endpoint, the separate FAM table we do not mix into them, the CEFR level-shape source, the missing official crosswalks, and transfer evidence that supports the phenomenon but not our hours-saved coefficients."
          />

          <p className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
            Written and maintained by{' '}
            <Link href="/about" className="underline underline-offset-4">
              {AUTHOR.name}
            </Link>
            . Found an error, or a source we should be using?{' '}
            <Link href="/calculator" className="underline underline-offset-4">
              Try the calculator
            </Link>{' '}
            and tell us what looks wrong.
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

function Provenance({ note }: { note?: string }) {
  if (!note) return null;
  return (
    <p className="mt-3 border-l-2 border-border pl-4 text-sm">
      <strong className="text-foreground">Estimated.</strong> {note}
    </p>
  );
}

export const Route = createFileRoute('/how-we-test')({
  loader: () => {
    const locale = getLocale();
    return {
      locale,
      url: canonicalUrl('/how-we-test', locale),
    };
  },
  head: ({ loaderData }) => {
    const url = loaderData?.url ?? `${envConfigs.app_url}/how-we-test`;
    const title = `How we work out language learning times | ${envConfigs.app_name}`;
    const description =
      'Every input behind our estimates, labelled as official, derived, or our own judgement — with sources and reasoning you can inspect.';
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
  component: HowWeTestPage,
});
