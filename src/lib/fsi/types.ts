/**
 * Core types for the FSI-based learning-time model.
 *
 * This module is deliberately framework-free — no React, no TanStack, no
 * database. Pure data and pure functions, so the model stays testable and
 * survives a framework change.
 *
 * See docs/CONVENTIONS.md: every constant in this directory carries a
 * `Provenance`. Numbers without a source do not ship.
 */

/**
 * How much weight a datum deserves. Always surfaced in the UI — an estimate
 * presented as a fact is the failure mode this whole type exists to prevent.
 */
export type Confidence =
  /** Published by the owning body (US State Dept, Council of Europe, …). */
  | 'official'
  /** Exact arithmetic from values published together by the owning body. */
  | 'derived-from-official'
  /** Not official, but reproduced consistently across independent sources. */
  | 'widely-reproduced'
  /** Our own coefficient. No published research backs it. */
  | 'estimate';

export type Provenance = {
  confidence: Confidence;
  sourceUrl: string;
  /** ISO date (YYYY-MM-DD). Re-verify anything older than 90 days. */
  fetchedAt: string;
  /** Required when confidence is 'estimate' — how the number was derived. */
  basis?: string;
  /**
   * Set when authorities disagree. Rendered next to the number, not buried
   * in a footnote. The HSK/CEFR mapping is the canonical example.
   */
  dispute?: string;
};

/**
 * FSI difficulty tier, named semantically rather than by Roman numeral.
 *
 * Distinct source versions circulate together: the current State Department
 * page uses four categories and current timelines, while a five-category form
 * usually carries legacy hour values. The legacy labels are rendered only for
 * reconciliation; model v2 keys calculations to the current source-backed
 * baselines rather than treating the versions as interchangeable.
 *
 * @see displayCategoryLabels in ./languages for rendering both schemes.
 */
export type FsiTier =
  /** 552–690 class hours. Languages close to English. */
  | 'similar'
  /** 828 class hours. */
  | 'moderate'
  /** 1,012 class hours. "Hard languages" — significant linguistic/cultural distance. */
  | 'hard'
  /** 2,200 class hours. "Super-hard languages". */
  | 'super-hard';

export type FsiBaselineKind = 'official-explicit' | 'derived-from-official';

/** A writing system, which drives a large share of the difficulty for readers. */
export type Script =
  | 'latin'
  | 'cyrillic'
  | 'greek'
  | 'arabic'
  | 'hebrew'
  | 'devanagari'
  | 'han'
  | 'kana-kanji'
  | 'hangul'
  | 'thai'
  | 'other';

export type Language = {
  /** BCP-47 primary subtag where one exists, else a stable slug. */
  code: string;
  /** English display name. */
  name: string;
  /**
   * NFATC class hours to an integrated ILR 3 in Speaking + Listening. This is
   * the baseline everything else scales from.
   */
  baselineHours: number;
  /** Weeks attached to this language or category on the current NFATC page. */
  baselineWeeks: number;
  /** Whether the language-level hour value is printed or transparently derived. */
  baselineKind: FsiBaselineKind;
  tier: FsiTier;
  script: Script;
  /**
   * Language family / branch, used by the related-language reduction.
   * Free-form but must match values in ./related-languages.
   */
  family: string;
  branch?: string;
  provenance: Provenance;
};

/** How the learner actually studies. Drives the efficiency coefficient. */
export type StudyMethod =
  /** FSI-equivalent: small-group intensive class with qualified instructors. */
  | 'intensive-class'
  /** Regular 1-on-1 lessons with a tutor, plus homework. */
  | 'tutor'
  /** Structured self-study course (textbook/audio programme) done seriously. */
  | 'structured-self-study'
  /** App only — Duolingo, Babbel, and similar, with no output practice. */
  | 'app-only'
  /** Living in-country with daily unavoidable use of the language. */
  | 'immersion';

/** Target proficiency, expressed on the CEFR scale the user recognises. */
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type EstimateInput = {
  languageCode: string;
  /**
   * Languages the learner already speaks at B1 or above, most useful first.
   * English is assumed and should not be listed.
   */
  knownLanguageCodes: string[];
  targetLevel: CefrLevel;
  method: StudyMethod;
  /** Minutes of genuine study per day. */
  minutesPerDay: number;
  /** Study days per week, 1–7. */
  daysPerWeek: number;
  /** Monthly budget in USD. Omit to skip the cost model. */
  monthlyBudgetUsd?: number;
};

export type EstimateBreakdown = {
  /** FSI baseline to ILR-3, before any adjustment. */
  baselineHours: number;
  /** Share of the baseline needed for the requested target level. */
  targetLevelFactor: number;
  /** Multiplier < 1 from already knowing a related language. */
  relatedLanguageFactor: number;
  /** Multiplier from the study method. 1.0 is FSI-equivalent instruction. */
  methodFactor: number;
};

export type Estimate = {
  /** Pins an output to the model that produced it for analytics comparability. */
  modelVersion: string;
  language: Language;
  targetLevel: CefrLevel;
  /** Total study hours after all adjustments. */
  totalHours: number;
  /** Calendar months at the stated pace. */
  months: number;
  /** Weekly hours implied by minutesPerDay × daysPerWeek. */
  hoursPerWeek: number;
  breakdown: EstimateBreakdown;
  /**
   * False when the chosen method cannot plausibly reach the target level at
   * all — app-only study aiming at C1, for example. When false, `totalHours`
   * is not meaningful and the UI must show `ceiling` instead of a date.
   */
  reachable: boolean;
  /** Highest level the chosen method can plausibly reach. */
  ceiling: CefrLevel;
  /**
   * Human-readable caveats to render with the result. Never empty — every
   * estimate rests on assumptions the user is entitled to see.
   */
  caveats: string[];
};
