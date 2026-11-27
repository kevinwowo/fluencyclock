import { getMerchant, type Merchant } from './merchants';

/**
 * Curated head-to-head comparisons.
 *
 * NOT generated. Six merchants would give fifteen pairs, and shipping all
 * fifteen from a template is the bulk-page pattern CLAUDE.md forbids —
 * "Rocket vs Anki" is not a comparison anyone searches for or needs. Each
 * entry here is a pair people actually weigh against each other, with a
 * hand-written verdict.
 *
 * Adding a pair means writing `theDifference` and `pickA`/`pickB`, not adding
 * a config line. If you cannot say something specific about the choice, the
 * page should not exist.
 *
 * What these pages can honestly claim is bounded: we have not run side-by-side
 * trials of these products. Everything below compares documented, checkable
 * attributes — method, price, level ceiling — plus the same matching logic
 * the calculator uses. No star ratings, no "we tested both".
 */

export type Comparison = {
  /** URL segment. Order matters: `a-vs-b` is what people type. */
  slug: string;
  aSlug: string;
  bSlug: string;
  /** The single sentence that answers "what actually differs". */
  theDifference: string;
  /** Who should pick A, in their own terms. */
  pickA: string;
  /** Who should pick B. */
  pickB: string;
  /**
   * The honest third option, when "neither" is a real answer. Optional, but
   * usually the most useful line on the page.
   */
  neither?: string;
  /**
   * Search-result title, without the site suffix. Optional: pages without one
   * fall back to "A vs B — which fits you".
   *
   * Added after GSC (3 months to 2026-11-27) showed four of these pages at
   * position 6-10 with zero clicks across ~390 impressions. Position 6 with
   * no clicks at all usually means the snippet does not answer the query:
   * "which fits you" promises a verdict without saying what it turns on.
   * These name the actual difference instead.
   */
  seoTitle?: string;
  /**
   * Meta description. Falls back to `theDifference`, which is written for the
   * page and can run past what Google shows (~155 characters).
   */
  seoDescription?: string;
  updated_at: string;
};

export const COMPARISONS: Comparison[] = [
  {
    // Search data (SEMrush, US, 2026-08-08) puts "pimsleur vs rocket
    // languages" and its reverse at 90/mo each against 30 for the Babbel
    // pairing — six times the demand, at KD 5. This is the pair people
    // actually weigh.
    slug: 'pimsleur-vs-rocket-languages',
    aSlug: 'pimsleur',
    bSlug: 'rocket-languages',
    theDifference:
      'Both are structured courses bought rather than rented, and they disagree about what a course is for. Pimsleur is audio that makes you speak from minute one and barely mentions the written language; Rocket explains the grammar and expects you at a desk.',
    pickA:
      'You have a commute, a dog to walk, or a kitchen to stand in — time where your hands and eyes are busy but your mouth is free. Speaking early matters more to you than understanding why.',
    pickB:
      'You want the rules laid out, you learn better seeing a language than hearing it, and reading and writing are part of what you mean by learning it.',
    neither:
      'They are more complementary than competing, and plenty of people run one of each: Pimsleur in the car, Rocket at the desk. If your target is B2 or above, neither gets you there alone — both are self-study, and the gap above B1 is made of correction only a person can give.',
    updated_at: '2026-08-08',
  },
  {
    slug: 'rocket-languages-vs-babbel',
    aSlug: 'rocket-languages',
    bSlug: 'babbel',
    theDifference:
      'One is a course you work through, the other is a habit you keep. Rocket is long-form and bought once; Babbel is fifteen minutes at a time and rented monthly.',
    pickA:
      'You want grammar explained rather than absorbed, you can sit down for forty minutes, and you would rather pay once than subscribe.',
    pickB:
      'Your study time is a commute or a queue, you want to be saying something by the end of week one, and a monthly fee you can cancel suits you better than a purchase.',
    neither:
      'If your target is B2 or above, neither one gets you there alone. Both are self-study products, and the gap above B1 is made of things only a person can give you — correction, unpredictable questions, and the pressure of having to answer.',
    updated_at: '2026-08-08',
  },
  {
    // Both are one-off purchases in the same band, and the search data has
    // this pairing well below Pimsleur-vs-Rocket — it earns a page because
    // "audio course or textbook course" is a real fork, not because of volume.
    slug: 'pimsleur-vs-babbel',
    aSlug: 'pimsleur',
    bSlug: 'babbel',
    theDifference:
      'One is bought once and listened to; the other is rented monthly and read. Pimsleur is audio built around speaking aloud from the first lesson; Babbel is short written exercises you tap through.',
    pickA:
      'Your study time happens while your hands and eyes are busy — commuting, walking, cooking — and you want to be producing sound rather than recognising it.',
    pickB:
      'Your study time is a queue or a sofa, you want to see the language written, and a cancellable monthly fee suits you better than a purchase.',
    neither:
      'They fail in the same place. Both are self-study, and above B1 the missing ingredient is someone correcting sentences you invented — which neither supplies at any price.',
    updated_at: '2026-08-08',
  },
  {
    // The comparison nobody publishes because neither side pays: the honest
    // free stack against the thing people actually buy first.
    slug: 'anki-vs-language-reactor',
    seoTitle: 'Anki vs Language Reactor: Two Free Tools, Opposite Jobs',
    seoDescription:
      'Both are free. Anki keeps what you have met; Language Reactor gets you more real input. Why most learners need both, and the gap neither covers.',
    aSlug: 'anki',
    bSlug: 'language-reactor',
    theDifference:
      'Both are free and they do opposite halves of the job. Anki makes you retain what you have already met; Language Reactor puts you in front of material you have not, at a level you can follow.',
    pickA:
      'You have a source of new language already — a class, a course, a textbook — and what you are losing is retention. Anki is the best tool in existence for that and costs nothing.',
    pickB:
      'You can already read or listen a little and need volume. Watching real material with support is how the vocabulary you drill turns into comprehension.',
    neither:
      'Most people should use both, and neither earns us anything, which is why you will rarely see them compared. The gap they share is output: neither one will tell you that a sentence you produced was wrong.',
    updated_at: '2026-08-08',
  },
  {
    slug: 'italki-vs-preply',
    aSlug: 'italki',
    bSlug: 'preply',
    theDifference:
      'Both are marketplaces for one-to-one lessons with the same basic model, so the real difference is price and how much sifting you are willing to do.',
    pickA:
      'You would rather pay a little more for a deeper pool of professional teachers, and you want the option of cheap community tutors for conversation practice separately.',
    pickB:
      'Budget is the binding constraint and you are willing to try several tutors to find one worth keeping.',
    neither:
      'At A1 with no self-study habit, either is expensive silence. Tutor time is worth most once you have something to be corrected on — build a base first, then buy the correction.',
    updated_at: '2026-08-08',
  },
  {
    // The decision that actually costs money: keep paying for an app, or
    // start paying a person. Sits directly on the method ceiling.
    slug: 'babbel-vs-italki',
    seoTitle: 'Babbel vs italki: App or Tutor, and When to Switch',
    seoDescription:
      'The app-or-person decision, not a product comparison. Below B1 a curriculum is worth paying for; past B1 you need someone correcting sentences you invent.',
    aSlug: 'babbel',
    bSlug: 'italki',
    theDifference:
      'This is the app-or-person decision, not a product comparison. Babbel is a curriculum you work through alone; italki is time with a human who reacts to what you say.',
    pickA:
      'You are below B1 and building a base. A curriculum is worth paying for at this stage, and tutor time spent on your first two hundred words is expensive silence.',
    pickB:
      'You are at or near B1 and have stopped moving. What is missing is correction of sentences you invented, and no subscription supplies it — this is the point where the money should change form.',
    neither:
      'If you have not yet proved to yourself that you will show up, both are premature. The free stack is competitive to about B1 and costs nothing to abandon.',
    updated_at: '2026-08-08',
  },
  {
    // The third corner of the same triangle as babbel-vs-italki and
    // babbel-vs-anki: paid human against free tool. A different argument from
    // either, which is the only reason it gets a page.
    slug: 'italki-vs-anki',
    aSlug: 'italki',
    bSlug: 'anki',
    theDifference:
      'The only real spending decision in language learning, stated plainly. Anki fixes what you already met in place; a tutor tells you that the sentence you just invented was wrong. Nothing free does the second thing.',
    pickA:
      'You are producing sentences and nobody is correcting them. That is the specific shortage money solves, and it is worth more than any number of subscriptions.',
    pickB:
      'You are still accumulating, and what you are losing is retention rather than accuracy. Anki is better at that than anything paid, and it costs nothing.',
    neither:
      'Almost everyone who gets somewhere runs both, in that order: Anki throughout, a person from around B1. They are not alternatives so much as different stages of the same plan.',
    updated_at: '2026-08-08',
  },
  {
    // Two marketplaces already compared on price; this one is about the
    // decision underneath both — buy lessons at all, or buy a course.
    slug: 'preply-vs-rocket-languages',
    aSlug: 'preply',
    bSlug: 'rocket-languages',
    theDifference:
      'Recurring lessons against a course bought once. Preply is a marketplace where you keep paying per hour of someone\u2019s attention; Rocket is a fixed body of material you own and work through at your own speed.',
    pickA:
      'You need accountability and correction, you will not sit down alone reliably, and a scheduled appointment is what makes you study at all.',
    pickB:
      'You are self-directed, you would rather own the material than rent the attention, and you want the total cost known in advance rather than accumulating.',
    neither:
      'For a first attempt at an easy language, neither is necessary yet. The free route is competitive to about B1 and costs nothing to walk away from, which most beginners eventually do.',
    updated_at: '2026-08-08',
  },
  {
    // Both free, both zero-commission, and the pairing that decides how a
    // beginner with no money actually starts.
    slug: 'language-reactor-vs-babbel',
    seoTitle: 'Language Reactor vs Babbel: Free Input or Paid Course?',
    seoDescription:
      'Language Reactor is free and makes real video watchable below your level. Babbel is a paid course that sets the order. Which fits depends on your level.',
    aSlug: 'language-reactor',
    bSlug: 'babbel',
    theDifference:
      'Free input against a paid path. Language Reactor makes real video watchable below your level; Babbel decides what you learn next and in what order. One supplies material, the other supplies a sequence.',
    pickA:
      'You can already follow a little, you have a source of structure elsewhere, and what you need is volume of real language rather than another curriculum.',
    pickB:
      'You are at zero and will not build your own path. Sequencing is the actual product of a subscription app, and it is worth paying for if you would not do it yourself.',
    neither:
      'At absolute zero, comprehensible input is not yet comprehensible, and a curriculum you abandon in month two was money spent proving you would abandon it. Fifteen free minutes a day for a month settles which of you this is.',
    updated_at: '2026-08-08',
  },
  {
    slug: 'babbel-vs-anki',
    seoTitle: 'Babbel vs Anki: Paid Course or Free Flashcards?',
    seoDescription:
      'Babbel lays out a course and when to review it. Anki is a free flashcard scheduler you fill yourself. How to tell which problem you actually have.',
    aSlug: 'babbel',
    bSlug: 'anki',
    theDifference:
      'Babbel decides what you learn and when you review it. Anki does neither, is free, and beats Babbel at the one thing it does.',
    pickA:
      'You want a path laid out and will not build one yourself. That is worth paying for, and it is the honest case for any app subscription.',
    pickB:
      'You already know what you need to memorise — a textbook, a class, a word list — and want retention rather than curriculum. Anki is free, and its spaced repetition is better than anything bundled into a paid app.',
    neither:
      'Most people who get somewhere use both: a course for structure, Anki for the vocabulary that course throws at you. They are not really competitors.',
    updated_at: '2026-08-08',
  },
];

const BY_SLUG = new Map(COMPARISONS.map((c) => [c.slug, c]));

export function getComparison(slug: string): Comparison | undefined {
  return BY_SLUG.get(slug);
}

export function listComparisons(): Comparison[] {
  return COMPARISONS;
}

export type ResolvedComparison = Comparison & { a: Merchant; b: Merchant };

/** Resolve a comparison's merchants, or null if either has been removed. */
export function resolveComparison(slug: string): ResolvedComparison | null {
  const comparison = getComparison(slug);
  if (!comparison) return null;
  const a = getMerchant(comparison.aSlug);
  const b = getMerchant(comparison.bSlug);
  if (!a || !b) return null;
  return { ...comparison, a, b };
}
