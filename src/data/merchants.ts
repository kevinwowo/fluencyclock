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
  | { model: 'subscription'; approxMonthlyUsd: number; note?: string }
  /** Bought once, used for a long time. */
  | { model: 'one-off'; approxUsd: number; note?: string }
  /**
   * Charged per lesson; the figure is a month at one lesson a week. Every
   * per-lesson merchant uses that same cadence so the comparison is like for
   * like (D-013). Before 2026-11-29 the cadence was unstated and differed.
   */
  | { model: 'per-lesson'; approxMonthlyUsd: number; note?: string };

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
      return `about $${pricing.approxMonthlyUsd}/month at one lesson a week`;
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

  /**
   * When the commercial terms behind `commission` were last read off their
   * source (`sourceUrl`). Internal: readers never see commission terms.
   */
  fetchedAt: string;
  /**
   * When the price shown to readers was last read off the merchant's own
   * pricing page. Falls back to `fetchedAt`.
   *
   * Split from `fetchedAt` on 2026-11-29. One date covered both price and
   * commission, so a price re-checked against the merchant's page could not
   * be dated without also claiming the commission had been re-checked —
   * and several affiliate pages refuse automated reads or omit the rate.
   * The reader-facing "last checked" line and the staleness warning are
   * about price, so they read this.
   */
  pricingCheckedAt?: string;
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
      note: 'Partner-program page on 2026-11-29: 20% for coupon and rebate sites, 40% for content partners, 60% for top performers. Cookie window and network not stated.',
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
      approxUsd: 150,
      note: 'Rocket Spanish list prices on 2026-11-29: Level 1 $149.95, Levels 1–2 $299.90, Levels 1–3 $449.85, lifetime access. Time-limited coupons are common; the figure is the entry level at list price.',
    },
    fetchedAt: '2026-11-29',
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
    pricing: {
      model: 'subscription',
      approxMonthlyUsd: 15,
      note: 'No monthly plan. my.babbel.com/en/prices on 2026-11-29: 3 months $45.75 ($15.25/mo), 6 months $80.70, 12 months $107.40 ($8.95/mo), lifetime $299.99 (a Black Friday price). The figure is the shortest plan, which is what someone not committing to a year pays.',
    },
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
    pricingCheckedAt: '2026-11-29',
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
      note: 'Spanish (Latin American) list prices on 2026-11-29: $150 per level, $575 for Levels 1–5, $798 for All Access lifetime; all were discounted for Black Friday. Subscription prices not verified — check before buying.',
    },
    fetchedAt: '2026-08-08',
    pricingCheckedAt: '2026-11-29',
    sourceUrl: 'https://www.pimsleur.com/affiliates',
  },
  {
    slug: 'italki',
    name: 'italki',
    network: 'direct / cj',
    commission: {
      type: 'cpa',
      amountUsd: 10,
      note: 'italki.com/affiliate-program on 2026-11-29 (page last updated 2026-10-21): at least $10 for every new student who completes a purchase. Was $18 when first recorded. Cookie window not stated.',
    },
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
    pricing: {
      model: 'per-lesson',
      approxMonthlyUsd: 43,
      note: 'Tutors set their own rates. The first 20 Spanish tutors on italki.com/en/teachers/spanish on 2026-11-29 listed $5–$19.95 an hour, median $10 — a sample of one page, not a figure italki publishes. The monthly figure is one lesson a week at that median (4.33 × $10), the same cadence used for Preply. It was $60 when first recorded.',
    },
    fetchedAt: '2026-11-29',
    pricingCheckedAt: '2026-11-29',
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
    pricing: {
      model: 'per-lesson',
      approxMonthlyUsd: 74,
      note: 'Billed every 28 days for a weekly plan of 1–5 hours (preply.com/en/how-it-works, 2026-11-29). Spanish classes start from $3 with an average of $17 (preply.com/en/online/spanish-tutors). The figure is the smallest plan, one lesson a week at the average (4.33 × $17), the same cadence used for italki: about $68 per 28 days, $74 a month. Preply does not say how long its average class is; italki rates are per hour. It was $40 when first recorded, before Preply moved to recurring plans.',
    },
    fetchedAt: '2026-08-07',
    pricingCheckedAt: '2026-11-29',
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
    fetchedAt: '2026-11-29',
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
    fetchedAt: '2026-11-29',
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

/** The date the reader-facing price was last checked. */
export function pricingCheckedOn(merchant: Merchant): string {
  return merchant.pricingCheckedAt ?? merchant.fetchedAt;
}

/** Days since the price was checked — what the reader-facing staleness warning uses. */
export function daysSincePriceCheck(merchant: Merchant, now: Date): number {
  const checked = new Date(`${pricingCheckedOn(merchant)}T00:00:00Z`).getTime();
  return Math.floor((now.getTime() - checked) / 86_400_000);
}

/** Days since `fetchedAt` (commission terms). */
export function daysSinceFetched(merchant: Merchant, now: Date): number {
  const fetched = new Date(`${merchant.fetchedAt}T00:00:00Z`).getTime();
  return Math.floor((now.getTime() - fetched) / 86_400_000);
}

/** Commercial terms older than this are treated as unverified. */
export const STALE_AFTER_DAYS = 90;
