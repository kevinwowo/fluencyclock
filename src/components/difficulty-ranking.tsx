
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
  TIER_HOURS,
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
  harder: boolean;
  scenario: string | null;
};

export const RANKINGS: Record<Ranking, RankingConfig> = {
  hardest: {
    slug: 'hardest-languages-to-learn',
    title: 'The hardest languages to learn, by published class hours',
    h1: 'The hardest languages to learn',
    description:
      "Ranked by the US Foreign Service Institute's published class hours rather than opinion — and what those hours actually go on in each language.",
    lede: "Every ranking of this kind is somebody's opinion dressed as a fact. This one is a table of the US Foreign Service Institute's published class-hour figures, which is the closest thing to an objective answer that exists — and it still needs the caveats below to be useful.",
    singularQuestion: {
      question: 'So what is the hardest language to learn?',
      answer:
        'The published data refuses to pick one, and that is the honest answer. Arabic, Cantonese, Japanese, Korean and Mandarin all sit at 2,200 class hours — FSI does not separate them. The one distinction the data does support is that Japanese is additionally flagged as usually harder than the rest of that group, mostly because its writing system asks for three scripts at once and most of its characters carry several readings. Anyone naming a single winner is adding an opinion to the data.',
    },
    order: 'desc',
    caveats: [
      {
        question: 'Hardest for whom?',
        answer:
          'For English speakers. FSI measures how long its own students — native English speakers, studying full time — need to reach professional working proficiency. The ranking would look completely different for a Japanese speaker, for whom Korean is far easier than Spanish. Difficulty is a relationship between two languages, not a property of one.',
      },
      {
        question: 'Does hardest mean impossible?',
        answer:
          'No, and the framing does more harm than the hours do. Mandarin at 2,200 hours is about four times Spanish, not out of reach — that is roughly three years at two hours a day. The number that should change your plans is not the total but the ceiling on your study method: no amount of app time reaches C1 in any of these languages.',
      },
      {
        question: 'Why do some lists say five categories and others say four?',
        answer:
          'Both numbering schemes circulate for the same underlying data. The State Department currently publishes four categories, with Category IV as the super-hard group; older and community sources commonly use five, with Category V as super-hard. The class-hour figures are identical either way, which is why this site keys on hours and shows both labels.',
      },
      {
        question: 'Is Arabic or Mandarin the hardest?',
        answer:
          'FSI gives them the same figure — 2,200 hours — so the published data does not separate them. Japanese is the only language in that group FSI additionally flags as usually harder than the rest, which is the one distinction the data actually supports.',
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
      "Ranked by the US Foreign Service Institute's published class hours — and why the gap between the easiest and the merely easy is smaller than the lists suggest.",
    lede: "The easiest languages for an English speaker are the ones closest to English, and the published figures put a tight cluster of them at the top. The interesting question is not which is easiest — they are within a hundred hours of each other — but what actually separates them.",
    singularQuestion: {
      question: 'The short answer',
      answer:
        'Spanish, by a nose, and mostly for a reason that has nothing to do with the language. FSI puts Spanish and Italian together at 600 class hours, with Portuguese, Romanian, Dutch, Danish, Norwegian and Swedish in the same band up to 750 — a spread of weeks, not years. What separates Spanish is everything around it: half a billion speakers, more courses, more tutors, more television, more chance of meeting someone to practise with. The easiest language to learn is the one you can most easily accumulate hours in.',
    },
    order: 'asc',
    caveats: [
      {
        question: 'How much easier is the easiest than the second easiest?',
        answer:
          'Barely at all. FSI groups Spanish, Italian, Portuguese, Romanian, Dutch, Danish, Norwegian and Swedish in one band spanning roughly 600 to 750 class hours. Choosing between them on difficulty is optimising a difference of weeks; choose on whether you will actually use it, which decides whether you finish.',
      },
      {
        question: 'Why is French listed higher than Spanish?',
        answer:
          'Both are in the easiest band, but French sits at the top of it at 750 hours while Spanish sits at the 600 floor. The gap is mostly sound: French spelling and speech have drifted much further apart, so listening lags reading for a long time. Spanish spelling is close to phonetic, and that is worth about 150 class hours.',
      },
      {
        question: 'Does easy mean quick?',
        answer:
          'Six hundred hours is still six hundred hours. At thirty minutes a day it is over five years. The easiest language on this list is easy relative to Mandarin, not easy in absolute terms, and underestimating that is the most common reason people quit at the intermediate plateau.',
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
      harder: l.harderWithinTier,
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
                      {r.harder && (
                        <span className="ml-1 text-foreground">
                          + flagged harder
                        </span>
                      )}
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
                    <th className="py-2 pr-4 font-medium">Four-category</th>
                    <th className="py-2 pr-4 font-medium">Five-category</th>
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
                        {TIER_HOURS[tier]}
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
                FSI measured English speakers starting from nothing. If you
                already speak a second language, the order changes — sometimes
                drastically. A Portuguese speaker learning Spanish is doing a
                fraction of the work this table implies. A Japanese speaker
                learning Korean is doing about three quarters of it, despite
                Korean sitting in the hardest band.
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
            Hours are FSI's published figures for full-time classroom study.{' '}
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
