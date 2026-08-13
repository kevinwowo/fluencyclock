import { describe, expect, it } from 'vitest';

import {
  DEFAULTS,
  budgetBand,
  buildEstimateParams,
  parseEstimateParams,
} from './params';
import type { EstimateInput } from './types';

const parse = (qs: string) => parseEstimateParams(new URLSearchParams(qs));

describe('parseEstimateParams', () => {
  it('reads a well-formed query string', () => {
    expect(parse('lang=es&to=B2&via=tutor&min=45&days=6&budget=40')).toEqual({
      languageCode: 'es',
      knownLanguageCodes: [],
      targetLevel: 'B2',
      method: 'tutor',
      minutesPerDay: 45,
      daysPerWeek: 6,
      monthlyBudgetUsd: 40,
    });
  });

  it('falls back to defaults rather than throwing on junk', () => {
    // A mangled shared link should still render a sensible page.
    const result = parse('lang=klingon&to=Z9&via=telepathy&min=abc&days=99');
    expect(result.languageCode).toBe(DEFAULTS.languageCode);
    expect(result.targetLevel).toBe(DEFAULTS.targetLevel);
    expect(result.method).toBe(DEFAULTS.method);
    expect(result.minutesPerDay).toBe(DEFAULTS.minutesPerDay);
    expect(result.daysPerWeek).toBe(7);
  });

  it('accepts an empty query string', () => {
    const result = parse('');
    expect(result.languageCode).toBe(DEFAULTS.languageCode);
    expect(result.monthlyBudgetUsd).toBeUndefined();
  });

  it('lowercases nothing but uppercases the CEFR level', () => {
    expect(parse('to=b1').targetLevel).toBe('B1');
  });

  it('clamps hostile numbers into range', () => {
    expect(parse('min=99999').minutesPerDay).toBe(600);
    expect(parse('min=-50').minutesPerDay).toBe(5);
    expect(parse('days=0').daysPerWeek).toBe(1);
    expect(parse('days=-3').daysPerWeek).toBe(1);
    expect(parse('budget=999999').monthlyBudgetUsd).toBe(10_000);
    expect(parse('budget=-10').monthlyBudgetUsd).toBe(0);
  });

  it('treats a zero budget as a real answer, not as absent', () => {
    // Someone with no money is not someone who declined to say.
    expect(parse('budget=0').monthlyBudgetUsd).toBe(0);
    expect(parse('').monthlyBudgetUsd).toBeUndefined();
  });

  describe('known languages', () => {
    it('accepts repeated params, as the checkbox form sends them', () => {
      expect(parse('known=es&known=fr').knownLanguageCodes).toEqual([
        'es',
        'fr',
      ]);
    });

    it('accepts a comma-separated list, as a shared link carries it', () => {
      expect(parse('known=es,fr,de').knownLanguageCodes).toEqual([
        'es',
        'fr',
        'de',
      ]);
    });

    it('drops unknown codes instead of rejecting the whole request', () => {
      expect(parse('known=es,klingon,fr').knownLanguageCodes).toEqual([
        'es',
        'fr',
      ]);
    });

    it('dedupes and caps the list', () => {
      expect(parse('known=es&known=es&known=es').knownLanguageCodes).toEqual([
        'es',
      ]);
      expect(
        parse('known=es,fr,de,it,pt,ru,ja,ko,ar').knownLanguageCodes
      ).toHaveLength(5);
    });
  });
});

describe('round trip', () => {
  it('survives build → parse unchanged', () => {
    const input: EstimateInput = {
      languageCode: 'ja',
      knownLanguageCodes: ['zh', 'ko'],
      targetLevel: 'C1',
      method: 'immersion',
      minutesPerDay: 120,
      daysPerWeek: 7,
      monthlyBudgetUsd: 150,
    };
    expect(parseEstimateParams(buildEstimateParams(input))).toEqual(input);
  });

  it('survives a round trip with no budget set', () => {
    const input: EstimateInput = {
      languageCode: 'de',
      knownLanguageCodes: [],
      targetLevel: 'A2',
      method: 'app-only',
      minutesPerDay: 20,
      daysPerWeek: 3,
    };
    const out = parseEstimateParams(buildEstimateParams(input));
    expect(out).toEqual({ ...input, monthlyBudgetUsd: undefined });
  });
});

describe('budgetBand', () => {
  it('buckets rather than storing an exact figure', () => {
    expect(budgetBand(undefined)).toBeUndefined();
    expect(budgetBand(0)).toBe('free');
    expect(budgetBand(25)).toBe('1-25');
    expect(budgetBand(26)).toBe('26-75');
    expect(budgetBand(200)).toBe('76-200');
    expect(budgetBand(201)).toBe('200+');
  });
});
