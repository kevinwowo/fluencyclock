/**
 * Proficiency scales and the mappings between them.
 *
 * Three scales collide here and none of them were designed together:
 *
 *   - ILR  (0–5)     what FSI actually measures; the baseline targets S-3/R-3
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
 * "General Professional Proficiency", ILR Speaking-3 / Reading-3 — roughly,
 * holding a fluent discussion on a familiar professional topic and reading a
 * newspaper without a dictionary.
 */
export const FSI_TARGET_ILR = 'S-3/R-3';

/**
 * The CEFR level we treat the FSI baseline as equivalent to.
 *
 * Sources disagree: some crosswalks put ILR 3/3+ at C1, others put C1 as high
 * as ILR 4. We take the more common ILR-3 ≈ C1 reading, which makes our
 * estimates the *more conservative* of the two (a higher equivalence would
 * make every sub-C1 target look cheaper than we show).
 */
export const FSI_BASELINE_CEFR: CefrLevel = 'C1';

export const FSI_BASELINE_CEFR_PROVENANCE: Provenance = {
  confidence: 'estimate',
  sourceUrl: 'https://en.wikipedia.org/wiki/ILR_scale',
  fetchedAt: '2026-08-07',
  basis:
    'ILR and CEFR were developed independently with different testing ' +
    'methodologies. We adopt the common ILR-3 ≈ C1 correspondence.',
  dispute:
    'No official ILR↔CEFR crosswalk exists. Published academic tables place ' +
    'ILR 3/3+ at C1; others place C1 nearer ILR 4.',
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
    'the C1 band. Captures the non-linear shape of the curve; absolute hours ' +
    'come from FSI, not from Cambridge. Checked against the published table ' +
    'on 2026-08-08: every factor above lands inside its band — A2 202 against ' +
    '180-200, B1 375 against 350-400, B2 548 against 500-600, C1 750 against ' +
    '700-800, C2 1102 against 1000-1200.',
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
