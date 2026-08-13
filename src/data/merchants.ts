/**
 * Merchant registry — metadata only, safe for the client bundle.
 *
 * Affiliate URLs are NOT here. They come from environment variables, resolved
 * server-side in ./merchant-urls.server.ts, and every outbound link goes
 * through /go/$merchant. Three reasons: affiliate links must never enter git
 * (CLAUDE.md), swapping a merchant should not need a code change, and routing
 * through our own redirect is the only way to attribute a click to the page
 * and query cluster that produced it.
 *
 * ALL COMMERCIAL TERMS BELOW EXPIRE. Every record carries `fetchedAt`; treat
 * anything older than 90 days as unverified and re-check the merchant's own
 * affiliate page before relying on it. See docs/CONVENTIONS.md.
 */

import type { CefrLevel, StudyMethod } from '@/lib/fsi';

export type CommissionModel =
  /** Flat amount per conversion. */
  | { type: 'cpa'; amountUsd: number; note?: string }
  /** Percentage of order value. */
  | { type: 'revshare'; percent: number; note?: string }
  /** Tiered by volume — `amountUsd` is the entry tier. */
  | { type: 'tiered'; amountUsd: number; maxAmountUsd: number; note?: string }
  /** Free resource. Carries no commission and is here on purpose. */
  | { type: 'none' };

/**
 * What the learner pays. Split by model because "no monthly fee" and "free"
 * are not the same thing, and conflating them recommended a $260 course to
 * someone who said their budget was zero (docs/MISTAKES.md M-015).
 */
export type Pricing =
  /** Genuinely costs nothing. */
  | { model: 'free' }
  /** Recurring monthly charge. */
  | { model: 'subscription'; approxMonthlyUsd: number }
  /** Bought once, used for a long time. */
  | { model: 'one-off'; approxUsd: number; note?: string }
  /** Charged per lesson; the figure is a typical month at a normal cadence. */
  | { model: 'per-lesson'; approxMonthlyUsd: number };

/**
 * Months a one-off purchase is spread over when comparing against a monthly
 * budget. A course bought once is worked through over roughly a year, so a
 * $260 course reads as about $22/month to someone budgeting monthly.
 *
 * ESTIMATE, and only ever used for ranking and affordability — never shown
 * as a price. The page shows the real number the learner will be charged.
 */
export const ONE_OFF_AMORTISATION_MONTHS = 12;

/** Monthly-equivalent cost, for budget comparison and ranking only. */
export function monthlyEquivalentUsd(pricing: Pricing): number {
  switch (pricing.model) {
    case 'free':
      return 0;
    case 'subscription':
    case 'per-lesson':
      return pricing.approxMonthlyUsd;
    case 'one-off':
      return pricing.approxUsd / ONE_OFF_AMORTISATION_MONTHS;
  }
}

/**
 * Can this learner afford it?
 *
 * A stated budget of zero means zero. Anything with a price is out, however
 * it is structured — that is the whole point of asking.
 */
export function isAffordable(pricing: Pricing, monthlyBudgetUsd: number): boolean {
  if (pricing.model === 'free') return true;
  if (monthlyBudgetUsd <= 0) return false;
  return monthlyEquivalentUsd(pricing) <= monthlyBudgetUsd;
}

/** Human-readable price, for display. Never the amortised figure. */
export function describePrice(pricing: Pricing): string {
  switch (pricing.model) {
    case 'free':
      return 'Free';
    case 'subscription':
      return `about $${pricing.approxMonthlyUsd}/month`;
    case 'per-lesson':
      return `about $${pricing.approxMonthlyUsd}/month at a normal cadence`;
    case 'one-off':
      return `about $${pricing.approxUsd} once`;
  }
}

export type Merchant = {
  slug: string;
  name: string;
  /** Affiliate network, or 'direct' for an in-house programme. */
  network: string;
  commission: CommissionModel;
  /** Attribution window in days. Null for free resources. */
  cookieDays: number | null;
  /** Whether renewals pay. Matters more than headline rate for subscriptions. */
  recurringCommission: boolean;
  /**
   * True when the programme vets applicants on existing traffic. These cannot
   * be relied on at launch — see docs/DECISIONS.md D-005.
   */
  approvalRequired: boolean;
  /** Env var holding the affiliate URL. Absent for free resources. */
  urlEnvKey?: string;
  /** Where the user lands when no affiliate URL is configured. */
  fallbackUrl: string;

  // ---- matching inputs (see docs/CLAUDE.md: rules precede commissions) ----

  /** Learner profiles this merchant genuinely suits. */
  bestFor: string;
  /**
   * Who should NOT pick this. Required — a recommendation without an honest
   * exclusion is an advert. Never ship an empty array.
   */
  notFor: string[];
  /** Study methods this merchant actually delivers. */
  methods: StudyMethod[];
  /** Highest CEFR level the product itself supports. */
  supportsUpTo: CefrLevel;
  /** What the learner pays, and how. */
  pricing: Pricing;

  fetchedAt: string;
  sourceUrl: string;
};

export const MERCHANTS: Merchant[] = [
  {
    slug: 'rocket-languages',
    name: 'Rocket Languages',
    network: 'clickbank / direct',
    commission: {
      type: 'revshare',
      percent: 40,
      note: 'Direct programme pays 40% to content partners; ClickBank APV was $103.95 on 2026-08-06.',
    },
    cookieDays: 60,
    recurringCommission: false,
    approvalRequired: true,
    urlEnvKey: 'AFFILIATE_URL_ROCKET_LANGUAGES',
    fallbackUrl: 'https://www.rocketlanguages.com/',
    bestFor:
      'Learners who want one structured course covering grammar explicitly, bought once rather than rented.',
    notFor: [
      'Anyone who wants live correction from a human — this is a recorded course',
      'Learners chasing a language Rocket does not cover',
      'People who abandon anything longer than 15 minutes a session',
    ],
    methods: ['structured-self-study'],
    supportsUpTo: 'B2',
    // Bought once, not free. Derived from the measured ClickBank average
    // commission of $103.95 at the 40% content-partner rate — so a typical
    // order is around $260. Using the measured figure beats guessing at a
    // list price that is discounted most weeks.
    pricing: {
      model: 'one-off',
      approxUsd: 260,
      note: 'Sold per level and heavily discounted at times; check the current offer.',
    },
    fetchedAt: '2026-08-07',
    sourceUrl: 'https://www.rocketlanguages.com/partner-program',
  },
  {
    slug: 'babbel',
    name: 'Babbel',
    network: 'impact',
    commission: {
      type: 'cpa',
      amountUsd: 32,
      note: 'Flat $32; lifetime-subscription sales pay up to $80.',
    },
    cookieDays: 30,
    recurringCommission: false,
    pricing: { model: 'subscription', approxMonthlyUsd: 14 },
    approvalRequired: false,
    urlEnvKey: 'AFFILIATE_URL_BABBEL',
    fallbackUrl: 'https://www.babbel.com/',
    bestFor:
      'Commuters and anyone with fifteen spare minutes a day who wants to start speaking early.',
    notFor: [
      'Anyone targeting B2 or above — app-only study stalls well below it',
      'Learners who need a language outside Babbel’s 14',
      'People who want grammar explained in depth rather than absorbed',
    ],
    methods: ['app-only'],
    supportsUpTo: 'B1',
    fetchedAt: '2026-08-07',
    sourceUrl: 'https://getlasso.co/affiliate/babbel/',
  },
  {
    slug: 'pimsleur',
    name: 'Pimsleur',
    network: 'impact',
    commission: {
      type: 'revshare',
      percent: 15,
      note: 'Impact is the official entry point and lists 15%. Third-party directories report anything from 12% to 40% — treat those as unverified and re-check in the network dashboard.',
    },
    cookieDays: 30,
    recurringCommission: false,
    approvalRequired: false,
    urlEnvKey: 'AFFILIATE_URL_PIMSLEUR',
    fallbackUrl: 'https://www.pimsleur.com/',
    bestFor:
      'Learners who want to speak from the first lesson and can give it thirty focused minutes of audio a day, hands-free.',
    notFor: [
      'Anyone who wants to read or write the language — the method is almost entirely spoken',
      'Learners who need grammar explained rather than absorbed by pattern',
      'People who cannot concentrate on audio alone, without a screen to look at',
    ],
    methods: ['structured-self-study'],
    supportsUpTo: 'B1',
    // Only figure Pimsleur's own site states is "starting at only $150". The
    // site also references All Access and Premium subscriptions whose monthly
    // pricing could not be confirmed. Recorded as the verified one-off rather
    // than a guessed subscription — being wrong in the direction that makes
    // something look cheaper is the M-015 failure mode.
    pricing: {
      model: 'one-off',
      approxUsd: 150,
      note: 'Pimsleur also sells monthly subscriptions whose current pricing we could not verify — check before buying.',
    },
    fetchedAt: '2026-08-08',
    sourceUrl: 'https://www.pimsleur.com/affiliates',
  },
  {
    slug: 'italki',
    name: 'italki',
    network: 'direct / cj',
    commission: { type: 'cpa', amountUsd: 18 },
    cookieDays: 45,
    recurringCommission: false,
    approvalRequired: false,
    urlEnvKey: 'AFFILIATE_URL_ITALKI',
    fallbackUrl: 'https://www.italki.com/',
    bestFor:
      'Learners who need a real person to correct their pronunciation, and anyone with an exam date.',
    notFor: [
      'Absolute beginners with no self-study habit — lessons are expensive silence otherwise',
      'People who cannot commit to a scheduled time each week',
      'Anyone uncomfortable speaking badly in front of a stranger, at least at first',
    ],
    methods: ['tutor'],
    supportsUpTo: 'C2',
    pricing: { model: 'per-lesson', approxMonthlyUsd: 60 },
    fetchedAt: '2026-08-07',
    sourceUrl:
      'https://www.talkio.ai/blog/language-learning-affiliate-programs-the-honest-guide-for-content-creators-2026',
  },
  {
    slug: 'preply',
    name: 'Preply',
    network: 'admitad',
    commission: {
      type: 'tiered',
      amountUsd: 6.49,
      maxAmountUsd: 32.49,
      note: 'Entry tier is $6.49 for the first 9 confirmed orders, rising to $32.49 past 50.',
    },
    cookieDays: 30,
    recurringCommission: false,
    approvalRequired: false,
    urlEnvKey: 'AFFILIATE_URL_PREPLY',
    fallbackUrl: 'https://preply.com/',
    bestFor:
      'Learners who want human lessons on a tight budget and are willing to try a few tutors.',
    notFor: [
      'Anyone who wants one vetted tutor rather than a marketplace to sift',
      'Learners who need a fixed curriculum — quality varies by tutor',
    ],
    methods: ['tutor'],
    supportsUpTo: 'C2',
    pricing: { model: 'per-lesson', approxMonthlyUsd: 40 },
    fetchedAt: '2026-08-07',
    sourceUrl: 'https://affiliateprogramsguru.com/programs/preply-affiliate-program/',
  },

  // ---- zero-commission options ----
  //
  // These pay nothing and must never be removed (CLAUDE.md, product integrity
  // rule 2). A recommender that only ever names paid products is an advert
  // wearing a calculator's clothes, and both readers and Google can tell.
  {
    slug: 'anki',
    name: 'Anki',
    network: 'none',
    commission: { type: 'none' },
    cookieDays: null,
    recurringCommission: false,
    approvalRequired: false,
    fallbackUrl: 'https://apps.ankiweb.net/',
    bestFor:
      'Anyone who needs to retain vocabulary — free, and better at spaced repetition than every paid app.',
    notFor: [
      'People who want a curriculum — Anki is a tool, not a course',
      'Anyone unwilling to spend an evening on setup',
      'Learners who need speaking practice, which this does not provide at all',
    ],
    methods: ['structured-self-study', 'app-only'],
    supportsUpTo: 'C2',
    pricing: { model: 'free' },
    fetchedAt: '2026-08-07',
    sourceUrl: 'https://apps.ankiweb.net/',
  },
  {
    slug: 'language-reactor',
    name: 'Language Reactor',
    network: 'none',
    commission: { type: 'none' },
    cookieDays: null,
    recurringCommission: false,
    approvalRequired: false,
    fallbackUrl: 'https://www.languagereactor.com/',
    bestFor:
      'Intermediate learners who want native input from video with dual subtitles, at no cost.',
    notFor: [
      'Beginners — unscripted native speech below A2 is noise, not input',
      'Anyone without a streaming subscription to point it at',
    ],
    methods: ['structured-self-study', 'immersion'],
    supportsUpTo: 'C1',
    pricing: { model: 'free' },
    fetchedAt: '2026-08-07',
    sourceUrl: 'https://www.languagereactor.com/',
  },
];

const BY_SLUG = new Map(MERCHANTS.map((m) => [m.slug, m]));

export function getMerchant(slug: string): Merchant | undefined {
  return BY_SLUG.get(slug);
}

export function listMerchants(): Merchant[] {
  return MERCHANTS;
}

/** Merchants that pay nothing. At least one must always reach the user. */
export function freeMerchants(): Merchant[] {
  return MERCHANTS.filter((m) => m.commission.type === 'none');
}

/** Merchants usable from day one, i.e. no traffic-gated application. */
export function launchableMerchants(): Merchant[] {
  return MERCHANTS.filter((m) => !m.approvalRequired);
}

/** Days since `fetchedAt`, for the staleness check in tests and in the UI. */
export function daysSinceFetched(merchant: Merchant, now: Date): number {
  const fetched = new Date(`${merchant.fetchedAt}T00:00:00Z`).getTime();
  return Math.floor((now.getTime() - fetched) / 86_400_000);
}

/** Commercial terms older than this are treated as unverified. */
export const STALE_AFTER_DAYS = 90;
