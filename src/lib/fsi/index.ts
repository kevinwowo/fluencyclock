/**
 * FSI learning-time model — public surface.
 *
 * Framework-free by design (see docs/ARCHITECTURE.md). Nothing in this
 * directory may import React, TanStack, or the database layer.
 */

export type {
  CefrLevel,
  Confidence,
  Estimate,
  EstimateBreakdown,
  EstimateInput,
  FsiBaselineKind,
  FsiTier,
  Language,
  Provenance,
  Script,
  StudyMethod,
} from './types';

export {
  DISPLAY_CATEGORY_LABELS,
  FSI_MODEL,
  LANGUAGES,
  TIER_HOUR_RANGES,
  getLanguage,
  listLanguages,
} from './languages';

export {
  METHOD_PROFILES,
  METHOD_PROVENANCE,
  getMethodProfile,
  listMethods,
  methodFactorFor,
} from './methods';
export type { MethodProfile } from './methods';

export {
  CEFR_LEVELS,
  FSI_BASELINE_CEFR,
  FSI_BASELINE_CEFR_PROVENANCE,
  FSI_TARGET_ILR,
  HSK_TO_CEFR,
  HSK_TO_CEFR_PROVENANCE,
  TARGET_LEVEL_FACTOR,
  TARGET_LEVEL_FACTOR_PROVENANCE,
  cefrRank,
  cefrToHsk,
  hskBand,
  hskToCefr,
} from './proficiency';
export type { HskLevel } from './proficiency';

export {
  RELATED_LANGUAGE_PROVENANCE,
  explainRelatedLanguages,
  relatedLanguageFactor,
} from './related-languages';

export { UnknownLanguageError, estimate } from './estimate';

export {
  IMPLAUSIBLE_HOURS_PER_DAY,
  solveDailyMinutes,
  solveKnownLanguageBoost,
  solveReachableLevel,
} from './solve';
export type {
  BoostResult,
  DailyMinutesResult,
  DeadlineInput,
  PaceInput,
  ReachableLevelResult,
} from './solve';

export { recommend } from './match';
export type { MatchResult, Recommendation } from './match';

export {
  DEFAULTS,
  budgetBand,
  buildEstimateParams,
  parseEstimateParams,
} from './params';
