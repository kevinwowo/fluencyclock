/**
 * Database schema (PostgreSQL dialect — Neon in production).
 *
 * This project has no accounts, payments, or CMS, so none of the upstream
 * boilerplate's 22 tables survive. Two tables carry the whole business:
 *
 *   outbound_clicks — every click through to a merchant, the raw material for
 *                     the validation gates in docs/PRODUCT.md
 *   subscribers     — the mailing list, the one asset no merchant can revoke
 *
 * Timestamps are `timestamptz`, which drizzle hands back as a JS `Date` — the
 * same type the SQLite `timestamp_ms` columns produced, so the three call
 * sites did not change when the dialect did. See docs/DECISIONS.md D-012.
 */

import { index, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

const table = pgTable;

/** `timestamptz` rather than a bare `timestamp`: an instant, not a wall clock. */
const ts = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });

/**
 * One row per click through to a merchant, written by /go/$merchant before
 * the redirect.
 *
 * Never delete or reset this table (see CLAUDE.md). The validation gates ask
 * questions raw click totals cannot answer — "did conversions come from at
 * least two query clusters?", "is one merchant carrying everything?" — so the
 * per-click context here is the point, not the count.
 */
export const outboundClick = table(
  'outbound_clicks',
  {
    id: text('id').primaryKey(),

    /** Merchant slug, matching src/data/merchants.ts. */
    merchant: text('merchant').notNull(),

    /** Path the click came from, e.g. /how-long-to-learn/chinese. */
    fromPage: text('from_page').notNull().default(''),

    /** A/B variant of the recommendation block, '' when not under test. */
    variant: text('variant').notNull().default(''),

    /**
     * Calculator input fingerprint — language, target level, method, budget
     * band. This is what makes a click attributable to a query cluster rather
     * than just a page, so keep writing it even when it looks redundant.
     */
    profile: text('profile').notNull().default(''),

    /** Referring URL, when the browser sends one. */
    referrer: text('referrer').notNull().default(''),

    /**
     * Coarse traffic source we resolved at click time (organic, reddit,
     * direct, …). Derived from the referrer so later analysis does not have
     * to re-parse historical URLs.
     */
    source: text('source').notNull().default(''),

    locale: text('locale').notNull().default(''),

    /**
     * Country from the CDN edge, when available. No IP address is stored —
     * it is not needed for any question worth asking, and storing it would
     * turn a click log into personal data.
     */
    country: text('country').notNull().default(''),

    createdAt: ts('created_at').defaultNow().notNull(),
  },
  (t) => [
    index('idx_outbound_clicks_merchant').on(t.merchant),
    index('idx_outbound_clicks_from_page').on(t.fromPage),
    index('idx_outbound_clicks_created_at').on(t.createdAt),
  ]
);

/** Mailing-list signups. No password, no session — an email and a source. */
export const subscriber = table(
  'subscribers',
  {
    id: text('id').primaryKey(),
    email: text('email').notNull().unique(),

    /** Page the signup form was on. */
    fromPage: text('from_page').notNull().default(''),

    locale: text('locale').notNull().default(''),

    /**
     * Set at signup — this list is single opt-in and sends no confirmation
     * mail. Kept as a column so switching to double opt-in later is a code
     * change rather than a migration.
     */
    confirmedAt: ts('confirmed_at'),

    /**
     * Once set, this address must never be mailed again. Every query that
     * builds a send list has to filter on it — that is the whole point of
     * storing it rather than deleting the row, which would let the same
     * person be re-added and mailed by a later import.
     */
    unsubscribedAt: ts('unsubscribed_at'),

    /**
     * Random per-subscriber secret for the unsubscribe link.
     *
     * A token rather than the email address or row id: an unsubscribe URL
     * containing an email lets anyone unsubscribe anyone by guessing, and one
     * containing a sequential id lets them walk the list. This is unguessable
     * and reveals nothing if it leaks out of an email.
     */
    unsubscribeToken: text('unsubscribe_token').notNull(),

    createdAt: ts('created_at').defaultNow().notNull(),
  },
  (t) => [
    index('idx_subscribers_created_at').on(t.createdAt),
    index('idx_subscribers_unsubscribe_token').on(t.unsubscribeToken),
  ]
);
