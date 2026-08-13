import { describe, expect, it } from 'vitest';

import type { Merchant } from '@/data/merchants';
import { MERCHANTS } from '@/data/merchants';

import { estimate } from './estimate';
import { recommend } from './match';
import type { EstimateInput } from './types';

const base: EstimateInput = {
  languageCode: 'zh',
  knownLanguageCodes: [],
  targetLevel: 'B1',
  method: 'tutor',
  minutesPerDay: 60,
  daysPerWeek: 5,
};

function run(overrides: Partial<EstimateInput> = {}, catalogue?: Merchant[]) {
  const input = { ...base, ...overrides };
  return recommend(input, estimate(input), catalogue);
}

describe('commission independence', () => {
  it('produces identical output when every commission is rewritten', () => {
    // The load-bearing test for CLAUDE.md product integrity rule 1. If
    // matching ever starts reading payouts, this breaks.
    const inflated: Merchant[] = MERCHANTS.map((m) =>
      m.commission.type === 'none'
        ? m
        : { ...m, commission: { type: 'cpa', amountUsd: 999 } as const }
    );
    const flattened: Merchant[] = MERCHANTS.map((m) =>
      m.commission.type === 'none'
        ? m
        : { ...m, commission: { type: 'cpa', amountUsd: 1 } as const }
    );

    const a = run({}, inflated).recommendations.map((r) => r.merchant.slug);
    const b = run({}, flattened).recommendations.map((r) => r.merchant.slug);
    const c = run().recommendations.map((r) => r.merchant.slug);

    expect(a).toEqual(c);
    expect(b).toEqual(c);
  });

  it('puts the worst-paying merchant first when it is the best fit', () => {
    // A learner who asked for a tutor gets Preply first. Preply's entry tier
    // pays $6.49 — the lowest commission in the catalogue — and it wins
    // because it is the cheapest tutor marketplace for the user. Fit and
    // user cost decide the order; payout is not an input.
    //
    // (An earlier version of this test asserted the top pick is never the
    // highest payer. That is not a real invariant — honest matching and a
    // high payout coincide all the time, as they do for Babbel on
    // app-only + A2.)
    const paidRanked = run({ method: 'tutor', targetLevel: 'B1' })
      .recommendations.filter((r) => !r.free)
      .map((r) => r.merchant.slug);

    expect(paidRanked[0]).toBe('preply');

    // Preply's entry tier pays less than either other flat-rate merchant.
    const flatPayout = (slug: string) => {
      const c = MERCHANTS.find((m) => m.slug === slug)!.commission;
      if (c.type !== 'cpa' && c.type !== 'tiered') {
        throw new Error(`${slug} is not a flat-rate merchant`);
      }
      return c.amountUsd;
    };
    expect(flatPayout('preply')).toBeLessThan(flatPayout('italki'));
    expect(flatPayout('preply')).toBeLessThan(flatPayout('babbel'));
  });
});

describe('free-option guarantee', () => {
  it('always returns at least one zero-commission option', () => {
    const cases: Partial<EstimateInput>[] = [
      {},
      { method: 'app-only', targetLevel: 'A1' },
      { method: 'tutor', targetLevel: 'C1' },
      { method: 'structured-self-study', targetLevel: 'B2' },
      { languageCode: 'es', targetLevel: 'A2', method: 'immersion' },
    ];
    for (const c of cases) {
      const result = run(c);
      expect(
        result.recommendations.some((r) => r.free),
        JSON.stringify(c)
      ).toBe(true);
    }
  });

  it('keeps the free option even when four paid merchants qualify', () => {
    const result = run({ targetLevel: 'A1', monthlyBudgetUsd: 1000 });
    expect(result.recommendations.length).toBeLessThanOrEqual(4);
    expect(result.recommendations.some((r) => r.free)).toBe(true);
  });
});

describe('every recommendation carries an exclusion', () => {
  it('never returns an empty notFor or an empty reasons list', () => {
    for (const r of run().recommendations) {
      expect(r.notFor.length, r.merchant.slug).toBeGreaterThan(0);
      expect(r.reasons.length, r.merchant.slug).toBeGreaterThan(0);
    }
  });
});

describe('unreachable targets', () => {
  it('warns and matches against a method that can actually get there', () => {
    const result = run({ method: 'app-only', targetLevel: 'C1' });

    expect(result.ceilingWarning).toBeDefined();
    expect(result.ceilingWarning?.chosenMethod).toBe('app-only');
    expect(result.ceilingWarning?.ceiling).toBe('B1');

    // The answer to "C1 with an app" is not a list of apps.
    const slugs = result.recommendations.map((r) => r.merchant.slug);
    expect(slugs).not.toContain('babbel');
    expect(result.recommendations.every((r) => r.methodUpgrade === 'tutor')).toBe(
      true
    );
  });

  it('leaves no warning when the method can reach the target', () => {
    expect(run({ method: 'tutor', targetLevel: 'C1' }).ceilingWarning).toBeUndefined();
  });
});

describe('hard filters', () => {
  it('excludes merchants that cannot reach the target, with a reason', () => {
    const result = run({ targetLevel: 'C1' });
    const excludedSlugs = result.excluded.map((e) => e.merchant.slug);
    expect(excludedSlugs).toContain('babbel');
    for (const e of result.excluded) {
      expect(e.reason.length).toBeGreaterThan(10);
    }
  });

  it('excludes merchants over budget', () => {
    const result = run({ monthlyBudgetUsd: 5 });
    const slugs = result.recommendations.map((r) => r.merchant.slug);
    expect(slugs).not.toContain('italki');
    expect(result.excluded.some((e) => e.merchant.slug === 'italki')).toBe(true);
  });

  it('still finds free options on a zero budget', () => {
    const result = run({ monthlyBudgetUsd: 0 });
    expect(result.recommendations.length).toBeGreaterThan(0);
    expect(result.recommendations.some((r) => r.free)).toBe(true);
  });

  it('recommends nothing that costs money when the budget is zero', () => {
    // A stated budget of nothing means nothing. This previously let a $260
    // one-off course through, because it had no monthly fee — see
    // docs/MISTAKES.md M-015.
    for (const method of ['structured-self-study', 'app-only', 'tutor'] as const) {
      const result = run({ monthlyBudgetUsd: 0, method, targetLevel: 'A2' });
      for (const rec of result.recommendations) {
        expect(rec.merchant.pricing.model, `${method}: ${rec.merchant.slug}`).toBe(
          'free'
        );
      }
    }
  });
});

describe('ranking', () => {
  it('puts a merchant delivering the chosen method above one that does not', () => {
    const result = run({ method: 'tutor', targetLevel: 'B1' });
    const first = result.recommendations[0].merchant;
    expect(first.methods).toContain('tutor');
  });

  it('is stable — repeated runs give the same order', () => {
    const a = run().recommendations.map((r) => r.merchant.slug);
    const b = run().recommendations.map((r) => r.merchant.slug);
    expect(a).toEqual(b);
  });
});
