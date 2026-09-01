import { describe, expect, it } from 'vitest';

import { estimate, UnknownLanguageError } from './estimate';
import { FSI_MODEL, LANGUAGES, getLanguage } from './languages';
import { METHOD_PROFILES } from './methods';
import { CEFR_LEVELS, TARGET_LEVEL_FACTOR, cefrToHsk } from './proficiency';
import { relatedLanguageFactor } from './related-languages';
import type { EstimateInput } from './types';

const base: EstimateInput = {
  languageCode: 'zh',
  knownLanguageCodes: [],
  targetLevel: 'B1',
  method: 'tutor',
  minutesPerDay: 60,
  daysPerWeek: 5,
};

describe('data integrity', () => {
  it('gives every language a provenance and a positive baseline', () => {
    for (const language of LANGUAGES) {
      expect(language.baselineHours, language.name).toBeGreaterThan(0);
      expect(language.provenance.sourceUrl, language.name).not.toBe('');
      expect(language.provenance.fetchedAt, language.name).toMatch(
        /^\d{4}-\d{2}-\d{2}$/
      );
    }
  });

  it('uses unique language codes', () => {
    const codes = LANGUAGES.map((l) => l.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('pins model v2 to the current NFATC schedule and endpoint', () => {
    expect(FSI_MODEL.version).toBe('nfatc-integrated-ilr3-v2');
    expect(FSI_MODEL.target).toMatch(/Speaking \+ Listening/);
    expect(FSI_MODEL.weeklySchedule).toEqual({
      classHours: 23,
      selfStudyHours: 17,
    });
  });

  it('keeps Category I language-specific and current', () => {
    expect(getLanguage('es')?.baselineHours).toBe(690);
    expect(getLanguage('fr')?.baselineHours).toBe(690);
    expect(getLanguage('it')?.baselineHours).toBe(552);
    expect(getLanguage('es')?.baselineKind).toBe('derived-from-official');
  });

  it('does not invent a current official baseline for an unlisted language', () => {
    expect(getLanguage('tl')).toBeUndefined();
  });

  it('documents the basis of every estimated method coefficient', () => {
    for (const profile of Object.values(METHOD_PROFILES)) {
      expect(profile.note.length, profile.method).toBeGreaterThan(20);
      expect(profile.factorLow, profile.method).toBeGreaterThan(0);
      expect(profile.factorHigh, profile.method).toBeGreaterThan(0);
    }
  });

  it('keeps target-level factors monotonically increasing', () => {
    const factors = CEFR_LEVELS.map((l) => TARGET_LEVEL_FACTOR[l]);
    for (let i = 1; i < factors.length; i++) {
      expect(factors[i]).toBeGreaterThan(factors[i - 1]);
    }
  });
});

describe('estimate', () => {
  it('carries the model version into every estimate result', () => {
    expect(estimate(base).modelVersion).toBe(FSI_MODEL.version);
  });

  it('rejects unknown languages instead of guessing', () => {
    expect(() => estimate({ ...base, languageCode: 'xx' })).toThrow(
      UnknownLanguageError
    );
  });

  it('rejects impossible study schedules', () => {
    expect(() => estimate({ ...base, minutesPerDay: 0 })).toThrow(RangeError);
    expect(() => estimate({ ...base, daysPerWeek: 8 })).toThrow(RangeError);
  });

  it('scales hours with the target level', () => {
    const a2 = estimate({ ...base, targetLevel: 'A2' });
    const b2 = estimate({ ...base, targetLevel: 'B2' });
    expect(b2.totalHours).toBeGreaterThan(a2.totalHours);
  });

  it('takes longer for a super-hard language than a similar one', () => {
    const chinese = estimate({ ...base, languageCode: 'zh' });
    const spanish = estimate({ ...base, languageCode: 'es' });
    expect(chinese.totalHours).toBeGreaterThan(spanish.totalHours * 3);
  });

  it('shortens the calendar when the learner studies more', () => {
    const light = estimate({ ...base, minutesPerDay: 30, daysPerWeek: 3 });
    const heavy = estimate({ ...base, minutesPerDay: 120, daysPerWeek: 7 });
    expect(heavy.months).toBeLessThan(light.months);
    expect(heavy.totalHours).toBe(light.totalHours);
  });

  it('does not add an unsupported current-NFATC penalty to Japanese', () => {
    const japanese = estimate({ ...base, languageCode: 'ja' });
    const korean = estimate({ ...base, languageCode: 'ko' });
    expect(japanese.totalHours).toBe(korean.totalHours);
  });

  it('always returns caveats', () => {
    expect(estimate(base).caveats.length).toBeGreaterThan(0);
  });
});

describe('method ceilings', () => {
  it('marks C1 unreachable by app alone but reachable with a tutor', () => {
    const app = estimate({ ...base, targetLevel: 'C1', method: 'app-only' });
    const tutor = estimate({ ...base, targetLevel: 'C1', method: 'tutor' });
    expect(app.reachable).toBe(false);
    expect(app.ceiling).toBe('B1');
    expect(tutor.reachable).toBe(true);
  });

  it('says so in the caveats when the target is out of reach', () => {
    const app = estimate({ ...base, targetLevel: 'C1', method: 'app-only' });
    expect(app.caveats.join(' ')).toMatch(
      /planning model caps.+B1.+judgement, not an NFATC finding/i
    );
  });

  it('needs more hours by app than by tutor for the same target', () => {
    const app = estimate({ ...base, method: 'app-only' });
    const tutor = estimate({ ...base, method: 'tutor' });
    expect(app.totalHours).toBeGreaterThan(tutor.totalHours);
  });
});

describe('level-scaled method penalty', () => {
  it("grows the app penalty as the target rises — an app's weakness is not being able to correct you, which barely bites at A1", () => {
    const a1 = estimate({ ...base, targetLevel: 'A1', method: 'app-only' });
    const b1 = estimate({ ...base, targetLevel: 'B1', method: 'app-only' });
    expect(a1.breakdown.methodFactor).toBeLessThan(b1.breakdown.methodFactor);
    expect(a1.breakdown.methodFactor).toBeLessThan(2);
  });

  it('keeps instruction-based methods flat across levels', () => {
    const a1 = estimate({ ...base, targetLevel: 'A1', method: 'tutor' });
    const c1 = estimate({ ...base, targetLevel: 'C1', method: 'tutor' });
    expect(a1.breakdown.methodFactor).toBe(c1.breakdown.methodFactor);
  });

  it('improves immersion as the target rises', () => {
    const a1 = estimate({ ...base, targetLevel: 'A1', method: 'immersion' });
    const c1 = estimate({ ...base, targetLevel: 'C1', method: 'immersion' });
    expect(c1.breakdown.methodFactor).toBeLessThan(a1.breakdown.methodFactor);
  });

  it('does not extrapolate past C1', () => {
    const c1 = estimate({ ...base, targetLevel: 'C1', method: 'app-only' });
    const c2 = estimate({ ...base, targetLevel: 'C2', method: 'app-only' });
    expect(c2.breakdown.methodFactor).toBe(c1.breakdown.methodFactor);
  });

  it('stays calibrated to FSI at the baseline: intensive class to C1 equals the published hours', () => {
    const chinese = estimate({
      ...base,
      languageCode: 'zh',
      targetLevel: 'C1',
      method: 'intensive-class',
    });
    const spanish = estimate({
      ...base,
      languageCode: 'es',
      targetLevel: 'C1',
      method: 'intensive-class',
    });
    expect(chinese.totalHours).toBe(2200);
    expect(spanish.totalHours).toBe(690);
  });
});

describe('related-language reduction', () => {
  const portuguese = getLanguage('pt')!;

  it('gives the biggest discount within a branch', () => {
    const sameBranch = relatedLanguageFactor([getLanguage('es')!], portuguese);
    const sameFamily = relatedLanguageFactor([getLanguage('ru')!], portuguese);
    expect(sameBranch).toBeLessThan(sameFamily);
    expect(sameFamily).toBeLessThan(1);
  });

  it('gives nothing for an unrelated language', () => {
    expect(relatedLanguageFactor([getLanguage('ko')!], portuguese)).toBe(1);
  });

  it('credits a shared non-Latin script across families', () => {
    const chinese = getLanguage('zh')!;
    expect(relatedLanguageFactor([getLanguage('ja')!], chinese)).toBeLessThan(1);
  });

  it('does not credit merely sharing the Latin alphabet', () => {
    const turkish = getLanguage('tr')!;
    expect(relatedLanguageFactor([getLanguage('sw')!], turkish)).toBe(1);
  });

  it('credits Japanese towards Korean despite no shared family or script', () => {
    // The generic family/script rules score these as unrelated, which is the
    // wrong answer for the most transferable pair in the whole model.
    const korean = getLanguage('ko')!;
    const japanese = getLanguage('ja')!;
    expect(relatedLanguageFactor([japanese], korean)).toBeLessThan(0.8);
    // …and symmetrically.
    expect(relatedLanguageFactor([korean], japanese)).toBeLessThan(0.8);
  });

  it('credits Chinese towards Korean, but far less than Japanese does', () => {
    // Sino-Korean vocabulary helps; the grammar and script share nothing.
    const korean = getLanguage('ko')!;
    const fromChinese = relatedLanguageFactor([getLanguage('zh')!], korean);
    const fromJapanese = relatedLanguageFactor([getLanguage('ja')!], korean);
    expect(fromChinese).toBeLessThan(1);
    expect(fromChinese).toBeGreaterThan(fromJapanese);
  });

  it('never stacks below the floor', () => {
    const all = ['es', 'it', 'fr', 'ro'].map((c) => getLanguage(c)!);
    expect(relatedLanguageFactor(all, portuguese)).toBeGreaterThanOrEqual(0.6);
  });

  it('cuts real hours off the estimate', () => {
    const monolingual = estimate({ ...base, languageCode: 'pt' });
    const hispanophone = estimate({
      ...base,
      languageCode: 'pt',
      knownLanguageCodes: ['es'],
    });
    expect(hispanophone.totalHours).toBeLessThan(monolingual.totalHours);
  });
});

describe('HSK mapping', () => {
  it('maps conservatively — HSK 6 is not C2', () => {
    expect(cefrToHsk('C2')).toBeNull();
    expect(cefrToHsk('B1')).toBe(5);
  });
});
