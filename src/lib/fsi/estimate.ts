/**
 * The estimate itself: FSI baseline → adjusted hours → calendar time.
 *
 *   totalHours = baseline
 *              × targetLevelFactor    (which CEFR level you actually want)
 *              × relatedLanguageFactor (what you already speak)
 *              × methodFactor          (how you are studying)
 *
 * Every factor is defined and sourced in its own module. Nothing is inlined
 * here, so the model can be audited factor by factor.
 */

import { FSI_MODEL, getLanguage } from './languages';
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
  const methodFactor = methodFactorFor(method, input.targetLevel);

  const totalHours =
    language.baselineHours *
    targetLevelFactor *
    related *
    methodFactor;

  const hoursPerWeek = (input.minutesPerDay / 60) * input.daysPerWeek;
  const months = totalHours / hoursPerWeek / WEEKS_PER_MONTH;

  const reachable = cefrRank(input.targetLevel) <= cefrRank(method.ceiling);

  return {
    modelVersion: FSI_MODEL.version,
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
      `This planning model caps ${method.label} around ${method.ceiling}. ` +
        `That ceiling is our conservative judgement, not an NFATC finding. ` +
        `The ${input.targetLevel} figure shown is the arithmetic before the ` +
        `ceiling is applied, not a prediction.`
    );
  }

  caveats.push(
    `The ${language.baselineHours}-class-hour baseline targets ${FSI_MODEL.target} ` +
      `under intensive NFATC instruction. Treating that endpoint as roughly ` +
      `${FSI_BASELINE_CEFR} is our estimate, not an official crosswalk.`
  );

  if (language.baselineKind === 'derived-from-official') {
    caveats.push(
      `${language.name}'s ${language.baselineHours} hours are derived from its ` +
        `${language.baselineWeeks}-week listing × ${FSI_MODEL.weeklySchedule.classHours} ` +
        `class hours per typical week; the page publishes the inputs and the ` +
        `Category I range rather than that language-level product.`
    );
  }

  caveats.push(
    `NFATC also describes ${FSI_MODEL.weeklySchedule.selfStudyHours} hours of ` +
      `self-study in a typical week. The baseline is class-contact time; this ` +
      `model does not silently add that programme workload to every method.`
  );

  caveats.push(method.note);

  caveats.push(...explainRelatedLanguages(known, language));

  caveats.push(
    'CEFR level factors and study-method coefficients are our own estimates, ' +
      'not published research. See /how-we-test for how each one was derived.'
  );

  return caveats;
}
