import { describe, expect, it } from 'vitest';

import {
  MERCHANTS,
  ONE_OFF_AMORTISATION_MONTHS,
  STALE_AFTER_DAYS,
  daysSinceFetched,
  daysSincePriceCheck,
  pricingCheckedOn,
  describePrice,
  freeMerchants,
  getMerchant,
  isAffordable,
  launchableMerchants,
  monthlyEquivalentUsd,
} from './merchants';

describe('merchant registry integrity', () => {
  it('uses unique slugs', () => {
    const slugs = MERCHANTS.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('sources and dates every commercial term', () => {
    for (const m of MERCHANTS) {
      expect(m.fetchedAt, m.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(m.sourceUrl, m.slug).toMatch(/^https:\/\//);
    }
  });

  it('keeps no affiliate URL in the source tree', () => {
    // Affiliate links belong in env, never in git (CLAUDE.md). Fallbacks are
    // the merchant's own plain URL and must carry no tracking parameters.
    for (const m of MERCHANTS) {
      expect(m.fallbackUrl, m.slug).not.toMatch(/[?&](aff|ref|tap_|hop|a_aid)/i);
      expect(m.fallbackUrl, m.slug).not.toContain('?');
    }
  });
});

describe('product integrity rules', () => {
  it('gives every merchant a non-empty notFor — a recommendation without an exclusion is an advert', () => {
    for (const m of MERCHANTS) {
      expect(m.notFor.length, m.slug).toBeGreaterThan(0);
      for (const reason of m.notFor) {
        expect(reason.length, m.slug).toBeGreaterThan(10);
      }
    }
  });

  it('always keeps at least one zero-commission option', () => {
    expect(freeMerchants().length).toBeGreaterThan(0);
  });

  it('leaves free options with no commission and no cookie window', () => {
    for (const m of freeMerchants()) {
      expect(m.commission.type, m.slug).toBe('none');
      expect(m.cookieDays, m.slug).toBeNull();
      expect(m.urlEnvKey, m.slug).toBeUndefined();
    }
  });

  it('has merchants usable without an approval gate, so launch is not blocked', () => {
    // docs/DECISIONS.md D-005: Rocket Languages vets applicants on traffic a
    // new site does not have. If this ever returns only gated merchants, the
    // launch plan is broken.
    const launchable = launchableMerchants();
    expect(launchable.length).toBeGreaterThanOrEqual(2);
    expect(launchable.some((m) => m.commission.type !== 'none')).toBe(true);
  });

  it('marks Rocket Languages as approval-gated', () => {
    expect(getMerchant('rocket-languages')?.approvalRequired).toBe(true);
  });
});

describe('pricing', () => {
  it('never labels a paid product as free', () => {
    // The bug this exists to prevent: Rocket Languages is bought once rather
    // than subscribed to, was modelled as approxMonthlyUsd 0, and therefore
    // rendered as "Free or one-off" beside a $14/month subscription — and
    // passed a zero budget filter. See docs/MISTAKES.md M-015.
    for (const m of MERCHANTS) {
      const free = m.commission.type === 'none';
      expect(m.pricing.model === 'free', m.slug).toBe(free);
      expect(describePrice(m.pricing).toLowerCase() === 'free', m.slug).toBe(
        free
      );
    }
  });

  it('quotes a real price for every paid product', () => {
    for (const m of MERCHANTS.filter((x) => x.pricing.model !== 'free')) {
      expect(monthlyEquivalentUsd(m.pricing), m.slug).toBeGreaterThan(0);
      expect(describePrice(m.pricing), m.slug).toMatch(/\$\d/);
    }
  });

  it('gives nothing but free options to a zero budget', () => {
    for (const m of MERCHANTS) {
      expect(isAffordable(m.pricing, 0), m.slug).toBe(
        m.pricing.model === 'free'
      );
    }
  });

  it('amortises a one-off purchase rather than treating it as costless', () => {
    const rocket = getMerchant('rocket-languages')!;
    expect(rocket.pricing.model).toBe('one-off');
    // Derived, not a hard-coded threshold: the old "> 15" assumed the $260
    // price recorded in August, and went false when the list price was
    // re-checked at $149.95.
    expect(monthlyEquivalentUsd(rocket.pricing)).toBe(
      (rocket.pricing as { approxUsd: number }).approxUsd / ONE_OFF_AMORTISATION_MONTHS
    );
    expect(monthlyEquivalentUsd(rocket.pricing)).toBeGreaterThan(0);
    // …and shows the real figure, not the amortised one.
    expect(describePrice(rocket.pricing)).toContain('once');
  });
});

describe('staleness', () => {
  it('counts days since the terms were fetched', () => {
    const m = getMerchant('babbel')!;
    expect(daysSinceFetched(m, new Date('2026-08-07T12:00:00Z'))).toBe(0);
    expect(daysSinceFetched(m, new Date('2026-09-06T00:00:00Z'))).toBe(30);
  });

  it('flags terms past the staleness window', () => {
    const m = getMerchant('babbel')!;
    const later = new Date('2027-01-01T00:00:00Z');
    expect(daysSinceFetched(m, later)).toBeGreaterThan(STALE_AFTER_DAYS);
  });
});

describe('price and commission are dated separately', () => {
  // Split on 2026-11-29: one date covered both, so a re-checked price could
  // not be dated without also claiming the commission had been re-checked.
  it('dates every price check in ISO form', () => {
    for (const m of MERCHANTS) {
      if (m.pricingCheckedAt) expect(m.pricingCheckedAt, m.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('falls back to the commission date when the price has no date of its own', () => {
    for (const m of MERCHANTS) {
      expect(pricingCheckedOn(m), m.slug).toBe(m.pricingCheckedAt ?? m.fetchedAt);
    }
  });

  it('never dates a price check before the record existed', () => {
    for (const m of MERCHANTS) {
      if (m.pricingCheckedAt) expect(m.pricingCheckedAt >= '2026-08-01', m.slug).toBe(true);
    }
  });

  it('measures staleness from the price date', () => {
    const m = { ...MERCHANTS[0], fetchedAt: '2026-01-01', pricingCheckedAt: '2026-11-29' };
    expect(daysSincePriceCheck(m, new Date('2026-11-29T12:00:00Z'))).toBe(0);
    expect(daysSinceFetched(m, new Date('2026-11-29T12:00:00Z'))).toBeGreaterThan(300);
  });
});

