
import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { EmailCapture } from '@/components/email-capture';
import { HoursChart } from '@/components/hours-chart';
import { JsonLd, breadcrumbSchema, faqSchema } from '@/components/seo/json-ld';
import { envConfigs } from '@/config';
import { listScenarios } from '@/content/scenarios';
import { Link } from '@/core/i18n/navigation';
import {
  DISPLAY_CATEGORY_LABELS,
  TIER_HOUR_RANGES,
  listLanguages,
  type FsiTier,
} from '@/lib/fsi';

/**
 * "Hardest / easiest languages to learn" — the two list-intent queries.
 *
 * Two routes, one component. The pages are genuinely separate — different end
 * of the table, different caveats, different decision being made — but the
 * machinery is identical, and each gets the URL its query deserves rather
 * than sharing a parent segment for the convenience of the router.
 *
 * Every competing page in this SERP is a ranked listicle. Ours is the same
 * published data with two things none of them have: what the hours actually go
 * on, per language, and a calculator that recomputes the ranking for the
 * reader's own situation — a monolingual English speaker and a Portuguese
 * speaker are not looking at the same list.
 */

export type Ranking = 'hardest' | 'easiest';

export type RankingConfig = {
  slug: string;
  title: string;
  h1: string;
  description: string;
  lede: string;
  /**
   * The singular-form question, answered before the table.
   *
   * SEMrush (2026-08-08, US): "what is the hardest language to learn" runs
   * 18,100/mo and "what is the easiest language to learn" 12,100 — the same
   * order of magnitude as the plural list queries these pages lead with. The
   * question deserves a direct answer, not an implied one.
   */
  singularQuestion: { question: string; answer: string };
  /** Which end of the table leads. */
  order: 'desc' | 'asc';
  caveats: { question: string; answer: string }[];
};

export type RankingRow = {
  code: string;
  name: string;
  hours: number;
  band: string;
  /** Machine-readable band, for grouping in the chart. */
  tier: FsiTier;
  scenario: string | null;
};

export const RANKINGS: Record<Ranking, RankingConfig> = {
  hardest: {
    slug: 'hardest-languages-to-learn',
    // Answer first. The previous title and lede opened with "NFATC programme
    // baselines" and "weeks×23 derivations", and the page sat at position 47
    // with no clicks across 202 queries (GSC, to 2026-11-27). Someone
    // searching "hardest languages to learn" wants the languages; the method
    // is still here, one sentence later. The figures are held to the model by
    // difficulty-ranking.test.ts.
    title: 'The Hardest Languages to Learn for English Speakers',
    h1: 'The hardest languages to learn',
    description:
      'Arabic, Cantonese, Japanese, Korean and Mandarin tie at 2,200 class hours, over three times Spanish. Every language ranked from US government data.',
    lede: "Five languages tie for hardest: Arabic, Cantonese, Japanese, Korean and Mandarin, each at 2,200 class hours in the US State Department's current training schedule — more than three times Spanish's 690. The data does not put one above the others, so neither does this page. The hardest groups have printed hour totals; for Category I, Spanish included, this site derives hours from the listed weeks at 23 class hours a week.",
    singularQuestion: {
      question: 'So what is the hardest language to learn?',
      answer:
        'The current published data refuses to pick one, and that is the honest answer. Arabic, Cantonese, Japanese, Korean and Mandarin all sit at 2,200 class hours — NFATC does not separate them. Older charts sometimes add a Japanese asterisk, but the current page does not, so model v2 assigns no numerical penalty. Anyone naming a single winner is adding an opinion to the data.',
    },
    order: 'desc',
    caveats: [
      {
        question: 'Hardest for whom?',
        answer:
          'For English-speaking NFATC students studying full time. The current endpoint is an integrated ILR 3 in speaking and listening, not a universal definition of fluency. The ranking would look completely different for a Japanese speaker, for whom Korean is far easier than Spanish. Difficulty is a relationship between two languages, not a property of one.',
      },
      {
        question: 'Does hardest mean impossible?',
        answer:
          'No, and the framing does more harm than the hours do. Mandarin at an explicit 2,200 class hours is about 3.2 times Spanish’s derived 690, not out of reach. This model also applies a conservative app-only ceiling at B1; that ceiling is a disclosed planning judgement, not an NFATC finding.',
      },
      {
        question: 'Why do some lists say five categories and others say four?',
        answer:
          'The State Department currently publishes four categories, with Category IV as the super-hard group. Older and community tables commonly use five and often carry the older 600 / 900 / 1,100 hour values. Those are not interchangeable with the current NFATC target and timelines, so this site labels the five-category form as legacy instead of pretending only the Roman numeral changed.',
      },
      {
        question: 'Is Arabic or Mandarin the hardest?',
        answer:
          'NFATC gives them the same figure — 2,200 class hours — so the current published data does not separate them. Model v2 keeps that tie and adds no hidden ordering.',
      },
    ],
  },
  easiest: {
    slug: 'easiest-languages-to-learn',
    title: 'What is the easiest language to learn? Ranked by class hours',
    // Singular, deliberately. SEMrush (2026-08-08, US) puts "easiest language
    // to learn" at 12,100/mo against 4,400 for the plural — the opposite of
    // the hardest cluster, where plural leads 18,100 to 6,600. The URL keeps
    // the plural because it is already the canonical.
    h1: 'What is the easiest language to learn?',
    description:
      'Ranked by current NFATC programme baselines — and why the gap between the easiest and the merely easy is smaller than the lists suggest.',
    lede: "The easiest languages for an English speaker are the ones closest to English, and the current source-backed baselines put them in a tight 552–690 class-hour group. The page ties seven languages at 24 weeks, which this site converts using its typical 23-hour class week, so an honest table cannot manufacture a single winner.",
    singularQuestion: {
      question: 'The short answer',
      answer:
        'The current NFATC page ties Danish, Dutch, Italian, Norwegian, Portuguese, Romanian and Swedish at 24 weeks, which derives to 552 class hours at its typical 23-hour class week. Spanish and French are listed at 30 weeks, deriving to 690. That does not make one of the seven universally easiest: access to teachers, media and people you will actually speak with can matter more than a six-week difference.',
    },
    order: 'asc',
    caveats: [
      {
        question: 'How much easier is the easiest than the second easiest?',
        answer:
          'The current table does not rank the seven 24-week languages against one another at all. Category I spans 552–690 class hours, a six-week difference between its two schedules. Choose among the tied languages on whether you will actually use one; the source does not support a finer order.',
      },
      {
        question: 'Why are French and Spanish both listed at 30 weeks?',
        answer:
          'The current NFATC page lists both at 30 weeks while the other seven Category I languages are listed at 24. It does not publish a causal explanation, so attributing the six weeks to spelling, pronunciation or any single language feature would go beyond the source.',
      },
      {
        question: 'Does easy mean quick?',
        answer:
          'Five hundred fifty-two class hours is still a large project, and NFATC also describes 17 hours of self-study in a typical week. The easiest category is easy relative to Mandarin, not easy in absolute terms. This calculator treats the class-hour figure as a benchmark, not a promise about your total workload.',
      },
      {
        question: 'Is any language easy enough to learn from an app alone?',
        answer:
          'For a start, yes; for a usable level, no. Our model caps app-only study around B1 regardless of language, because the gap above it is made of things an app does not provide — correction of what you produce, and unpredictable input. That ceiling does not move because the language is easy.',
      },
    ],
  },
};

const TIER_ORDER: FsiTier[] = ['similar', 'moderate', 'hard', 'super-hard'];

/** Every modelled language, ordered for the ranking, linked where written up. */
export function buildRankingRows(
  config: RankingConfig,
  locale: string
): RankingRow[] {
  const scenarios = new Map(
    listScenarios(locale).map((s) => [s.languageCode, s.slug])
  );
  return listLanguages()
    .map((l) => ({
      code: l.code,
      name: l.name,
      hours: l.baselineHours,
      band: l.tier.replace('-', ' '),
      tier: l.tier,
      scenario: scenarios.get(l.code) ?? null,
    }))
    .sort((a, b) =>
      config.order === 'desc'
        ? b.hours - a.hours || a.name.localeCompare(b.name)
        : a.hours - b.hours || a.name.localeCompare(b.name)
    );
}

export function DifficultyRanking({
  config,
  rows,
  url,
  path,
  subscribed,
}: {
  config: RankingConfig;
  rows: RankingRow[];
  url: string;
  path: string;
  subscribed?: string;
}) {

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd
        data={faqSchema([config.singularQuestion, ...config.caveats])}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Home', url: envConfigs.app_url },
          { name: config.h1, url },
        ])}
      />
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <article className="mx-auto max-w-[68ch]">
          <h1 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            {config.h1}
          </h1>
          <p className="mt-6 border-l-2 border-foreground/40 pl-5 text-lg leading-relaxed">
            {config.lede}
          </p>

          <section className="mt-10 border-t border-border pt-8">
            <h2 className="font-serif text-xl">
              {config.singularQuestion.question}
            </h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              {config.singularQuestion.answer}
            </p>
          </section>

          {/* Chart first, table second. The chart answers "how much harder"
              at a glance; the table answers "what exactly" for the reader who
              came for a specific language. Neither replaces the other. */}
          <HoursChart rows={rows} />

          <div className="mt-10 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 pr-4 font-medium">Language</th>
                  <th className="py-2 pr-4 font-medium">FSI hours</th>
                  <th className="py-2 font-medium">Band</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.code}
                    className="border-b border-border last:border-0"
                  >
                    <td className="py-2.5 pr-4">
                      {r.scenario ? (
                        <Link
                          href={`/how-long-to-learn/${r.scenario}`}
                          className="font-medium underline underline-offset-4"
                        >
                          {r.name}
                        </Link>
                      ) : (
                        r.name
                      )}
                    </td>
                    <td className="py-2.5 pr-4 tabular-nums">{r.hours}</td>
                    <td className="py-2.5 capitalize text-muted-foreground">
                      {r.band}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Linked languages have a full write-up of where the hours actually
            go. The rest are in the calculator.
          </p>

          <section className="mt-12 border-t border-border pt-8">
            <h2 className="font-serif text-xl">The bands, and what they mean</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="py-2 pr-4 font-medium">Band</th>
                    <th className="py-2 pr-4 font-medium">Current</th>
                    <th className="py-2 pr-4 font-medium">Legacy label</th>
                    <th className="py-2 text-right font-medium">Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {TIER_ORDER.map((tier) => (
                    <tr
                      key={tier}
                      className="border-b border-border last:border-0"
                    >
                      <td className="py-2 pr-4 capitalize">
                        {tier.replace('-', ' ')}
                      </td>
                      <td className="py-2 pr-4 text-muted-foreground">
                        {DISPLAY_CATEGORY_LABELS[tier].fourTier}
                      </td>
                      <td className="py-2 pr-4 text-muted-foreground">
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
            </div>
          </section>

          <section className="mt-12 border-t border-border pt-8">
            <h2 className="font-serif text-xl">This ranking is not yours</h2>
            <div className="mt-3 space-y-3 text-muted-foreground">
              <p>
                The current NFATC categories are programme benchmarks for
                English-speaking students. If you already speak a second
                language, our model changes the estimate — sometimes
                substantially. Those discounts are our explicit estimates,
                not measurements contained in the NFATC table.
              </p>
              <p>
                The study method matters more than the ranking does. Thirty
                minutes a day on an app puts the easiest language on this list
                at over five years, which is longer than the hardest language
                takes with a tutor and real hours.
              </p>
            </div>
            <p className="mt-5">
              <Link
                href="/calculator"
                className="inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                Recompute this for your own situation
              </Link>
            </p>
          </section>

          <section className="mt-12 border-t border-border pt-8">
            <h2 className="font-serif text-xl">Common questions</h2>
            <dl className="mt-4 space-y-5">
              {config.caveats.map((c) => (
                <div key={c.question}>
                  <dt className="font-medium">{c.question}</dt>
                  <dd className="mt-1 text-muted-foreground">{c.answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* These pages are the largest traffic cluster on the site and had
              no route to a course page at all. A per-language match makes no
              sense here — the page is about thirty of them — so this points
              at the decision pages instead. Internal links only. */}
          <section className="mt-14 border-t border-border pt-8">
            <h2 className="font-serif text-2xl font-normal tracking-tight">
              Once you have picked one
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              The hours tell you what a language costs. They do not tell you
              how to spend them, and the method you choose moves the total by
              more than the gap between two neighbouring difficulty bands.
            </p>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <Link
                  href="/calculator"
                  className="font-medium underline underline-offset-4"
                >
                  Run your own numbers
                </Link>{' '}
                <span className="text-muted-foreground">
                  — target level, method and languages you already speak, which
                  between them change the answer by a factor of three.
                </span>
              </li>
              <li>
                <Link
                  href="/courses"
                  className="font-medium underline underline-offset-4"
                >
                  What to actually study with
                </Link>{' '}
                <span className="text-muted-foreground">
                  — every option we track, including the two that cost nothing
                  and earn us nothing.
                </span>
              </li>
              <li>
                <Link
                  href="/compare"
                  className="font-medium underline underline-offset-4"
                >
                  Head-to-head comparisons
                </Link>{' '}
                <span className="text-muted-foreground">
                  — ten pairings people genuinely weigh against each other,
                  each with a case for picking neither.
                </span>
              </li>
            </ul>
          </section>

          <EmailCapture
            fromPage={path}
            locale="en"
            status={subscribed}
            heading="New languages, as they land"
            blurb="We add one language at a time, each with its own breakdown rather than a row in a table."
          />

          <p className="mt-8 border-t border-border pt-6 text-sm text-muted-foreground">
            Hours are current NFATC programme baselines: explicit for Categories
            II–IV and transparently derived from the published Category I weeks.{' '}
            <Link href="/how-we-test" className="underline underline-offset-4">
              How we adjust them
            </Link>{' '}
            for the level you want and the way you actually study.
          </p>
        </article>
      </main>
      <Footer />
    </div>
  );
}
