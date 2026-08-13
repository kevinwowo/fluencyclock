/**
 * The estimate itself: FSI baseline → adjusted hours → calendar time.
 *
 *   totalHours = baseline
 *              × targetLevelFactor    (which CEFR level you actually want)
 *              × relatedLanguageFactor (what you already speak)
 *              × methodFactor          (how you are studying)
 *              × withinTierFactor      (harder-than-peers languages)
 *
 * Every factor is defined and sourced in its own module. Nothing is inlined
 * here, so the model can be audited factor by factor.
 */

import { getLanguage } from './languages';
import { getMethodProfile, methodFactorFor } from './methods';
import {
  FSI_BASELINE_CEFR,
  TARGET_LEVEL_FACTOR,
  cefrRank,
} from './proficiency';
import {
  explainRelatedLanguages,
  relatedLanguageFactor,
} from './related-languages';
import type { Estimate, EstimateInput, Language } from './types';

/**
 * Penalty for languages FSI marks as harder than others in their tier
 * (Japanese among the super-hard group, Finnish and Hungarian among the hard
 * group, and so on). ESTIMATE — FSI flags these languages but publishes no
 * separate hour figure for them.
 */
const WITHIN_TIER_PENALTY = 1.15;

const WEEKS_PER_MONTH = 52 / 12;

export class UnknownLanguageError extends Error {
  constructor(code: string) {
    super(`Unknown language code: ${code}`);
    this.name = 'UnknownLanguageError';
  }
}

function resolveKnown(codes: string[]): Language[] {
  return codes
    .map((code) => getLanguage(code))
    .filter((l): l is Language => l !== undefined);
}

export function estimate(input: EstimateInput): Estimate {
  const language = getLanguage(input.languageCode);
  if (!language) throw new UnknownLanguageError(input.languageCode);

  if (input.minutesPerDay <= 0) {
    throw new RangeError('minutesPerDay must be greater than 0');
  }
  if (input.daysPerWeek < 1 || input.daysPerWeek > 7) {
    throw new RangeError('daysPerWeek must be between 1 and 7');
  }

  const method = getMethodProfile(input.method);
  const known = resolveKnown(input.knownLanguageCodes);

  const targetLevelFactor = TARGET_LEVEL_FACTOR[input.targetLevel];
  const related = relatedLanguageFactor(known, language);
  const withinTier = language.harderWithinTier ? WITHIN_TIER_PENALTY : 1;
  const methodFactor = methodFactorFor(method, input.targetLevel);

  const totalHours =
    language.baselineHours *
    targetLevelFactor *
    related *
    methodFactor *
    withinTier;

  const hoursPerWeek = (input.minutesPerDay / 60) * input.daysPerWeek;
  const months = totalHours / hoursPerWeek / WEEKS_PER_MONTH;

  const reachable = cefrRank(input.targetLevel) <= cefrRank(method.ceiling);

  return {
    language,
    targetLevel: input.targetLevel,
    totalHours: Math.round(totalHours),
    months: Math.round(months * 10) / 10,
    hoursPerWeek: Math.round(hoursPerWeek * 10) / 10,
    breakdown: {
      baselineHours: language.baselineHours,
      targetLevelFactor,
      relatedLanguageFactor: Math.round(related * 100) / 100,
      methodFactor: Math.round(methodFactor * 100) / 100,
      withinTierFactor: withinTier,
    },
    reachable,
    ceiling: method.ceiling,
    caveats: buildCaveats({ input, language, method, known, reachable }),
  };
}

function buildCaveats({
  input,
  language,
  method,
  known,
  reachable,
}: {
  input: EstimateInput;
  language: Language;
  method: ReturnType<typeof getMethodProfile>;
  known: Language[];
  reachable: boolean;
}): string[] {
  const caveats: string[] = [];

  if (!reachable) {
    caveats.push(
      `${method.label} tops out around ${method.ceiling}. No amount of ` +
        `additional time with this method alone reliably reaches ` +
        `${input.targetLevel} — the figure shown is what the hours would be ` +
        `if it could, not a prediction that it will.`
    );
  }

  caveats.push(
    `The ${language.baselineHours}-hour baseline is FSI's figure for ` +
      `reaching ILR S-3/R-3 (roughly ${FSI_BASELINE_CEFR}) under intensive ` +
      `classroom instruction. It is not an app-hours figure.`
  );

  caveats.push(method.note);

  if (language.harderWithinTier) {
    caveats.push(
      `FSI singles out ${language.name} as usually harder than other ` +
        `languages in its group, so we add ${Math.round(
          (WITHIN_TIER_PENALTY - 1) * 100
        )}%.`
    );
  }

  caveats.push(...explainRelatedLanguages(known, language));

  caveats.push(
    'CEFR level factors and study-method coefficients are our own estimates, ' +
      'not published research. See /how-we-test for how each one was derived.'
  );

  return caveats;
}
