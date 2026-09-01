/**
 * Proficiency scales and the mappings between them.
 *
 * Three scales collide here and none of them were designed together:
 *
 *   - ILR  (0–5)     what NFATC actually measures; v2 targets integrated 3
 *   - CEFR (A1–C2)   what learners recognise
 *   - HSK  (1–9)     what Chinese learners actually sit exams for
 *
 * There is no official crosswalk between any pair of them. Every mapping in
 * this file is an approximation and is labelled as one. The UI renders the
 * dispute text next to the number — not in a footnote.
 */

import type { CefrLevel, Provenance } from './types';

export const CEFR_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

/** Ordinal position, for comparisons like "is the ceiling below the target". */
export function cefrRank(level: CefrLevel): number {
  return CEFR_LEVELS.indexOf(level);
}

/**
 * What FSI's baseline actually measures.
 *
 * The current NFATC page describes an integrated score of 3 in Speaking and
 * Listening. A separate current FAM table still publishes S-3/R-3 course
 * lengths; those are a different target and are not mixed into model v2.
 */
export const FSI_TARGET_ILR = 'integrated ILR 3 (Speaking + Listening)';

/**
 * The CEFR level we treat the FSI baseline as equivalent to.
 *
 * No standards body publishes a crosswalk for NFATC's integrated oral score.
 * We retain ILR 3 ≈ C1 as an explicit modelling assumption, not as a label for
 * the official endpoint.
 */
export const FSI_BASELINE_CEFR: CefrLevel = 'C1';

export const FSI_BASELINE_CEFR_PROVENANCE: Provenance = {
  confidence: 'estimate',
  sourceUrl: 'https://en.wikipedia.org/wiki/ILR_scale',
  fetchedAt: '2026-08-07',
  basis:
    'ILR and CEFR were developed independently with different testing ' +
    'methodologies. Model v2 treats NFATC integrated ILR 3 in Speaking and ' +
    'Listening as approximately C1 solely to scale the CEFR planning curve.',
  dispute:
    'No official ILR↔CEFR crosswalk exists, and the current NFATC endpoint is ' +
    'an integrated Speaking + Listening score rather than the S-3/R-3 pair ' +
    'used by the separate Foreign Affairs Manual course table.',
};

/**
 * Share of the FSI baseline needed to reach each CEFR level.
 *
 * Derived by taking Cambridge/Council of Europe guided-learning-hour bands
 * for CEFR levels and normalising them against the C1 band, then applying
 * that curve to each language's FSI baseline. This captures the important
 * non-linearity: early levels arrive fast, the top of the scale does not.
 *
 * ESTIMATE. The guided-hour bands are published for English as a second
 * language; we assume the *shape* of the curve transfers to other languages
 * even though the absolute hours plainly do not.
 */
export const TARGET_LEVEL_FACTOR: Record<CefrLevel, number> = {
  A1: 0.13,
  A2: 0.27,
  B1: 0.5,
  B2: 0.73,
  C1: 1.0,
  C2: 1.47,
};

export const TARGET_LEVEL_FACTOR_PROVENANCE: Provenance = {
  confidence: 'estimate',
  sourceUrl:
    'https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours',
  fetchedAt: '2026-08-08',
  basis:
    'Cambridge guided-learning-hour bands per CEFR level, normalised against ' +
    'the C1 band to approximate the non-linear shape of the curve; absolute ' +
    'hours come from the NFATC baseline, not from Cambridge. This is not a ' +
    'level-by-level fit: for example, 0.27 × the 750-hour C1 midpoint gives ' +
    '202.5 hours at A2, slightly above Cambridge\'s 180–200 band.',
};

// ---------------------------------------------------------------------------
// HSK
// ---------------------------------------------------------------------------

export type HskLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/**
 * HSK 3.0 band, per 国际中文教育中文水平等级标准 (GF0025-2021), in force
 * since 2021-07-01. Nine levels grouped into three bands.
 */
export function hskBand(level: HskLevel): 'elementary' | 'intermediate' | 'advanced' {
  if (level <= 3) return 'elementary';
  if (level <= 6) return 'intermediate';
  return 'advanced';
}

/**
 * Conservative HSK → CEFR mapping.
 *
 * Read the dispute below before touching these numbers. Hanban has long
 * claimed a clean 1:1 correspondence (old HSK 1–6 → CEFR A1–C2). That claim
 * was rejected by CEFR bodies and is contested by the German and French
 * associations of Chinese-language teachers, who place old HSK 6 nearer B2/C1
 * than C2.
 *
 * We deliberately map low. Telling a learner that HSK 6 is C2 when the field
 * says B2–C1 would make our own time estimates look better than they are —
 * which is exactly the bias this site exists to correct.
 */
export const HSK_TO_CEFR: Record<HskLevel, CefrLevel> = {
  1: 'A1',
  2: 'A1',
  3: 'A2',
  4: 'A2',
  5: 'B1',
  6: 'B1',
  7: 'B2',
  8: 'B2',
  9: 'C1',
};

export const HSK_TO_CEFR_PROVENANCE: Provenance = {
  confidence: 'estimate',
  sourceUrl: 'https://en.wikipedia.org/wiki/Zhongwen_Shuiping_Kaoshi',
  fetchedAt: '2026-08-07',
  basis:
    'Conservative reading of the contested HSK/CEFR correspondence, mapping ' +
    'low rather than high.',
  dispute:
    "Hanban's claimed 1:1 HSK↔CEFR equivalence was rejected by CEFR bodies. " +
    'German and French associations of Chinese-language teachers place old ' +
    'HSK 6 around B2–C1, not C2. No official mapping exists.',
};

export function hskToCefr(level: HskLevel): CefrLevel {
  return HSK_TO_CEFR[level];
}

/** Lowest HSK level that reaches or exceeds the given CEFR level, if any. */
export function cefrToHsk(level: CefrLevel): HskLevel | null {
  const target = cefrRank(level);
  const found = (Object.keys(HSK_TO_CEFR) as unknown as HskLevel[])
    .map(Number)
    .sort((a, b) => a - b)
    .find((hsk) => cefrRank(HSK_TO_CEFR[hsk as HskLevel]) >= target);
  return (found as HskLevel | undefined) ?? null;
}
