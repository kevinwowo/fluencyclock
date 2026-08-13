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
 * Two numbering schemes circulate for the same underlying data: the State
 * Department currently publishes four categories (I–IV, IV = super-hard),
 * while a five-category scheme (I–V, V = super-hard) is widespread in
 * community sources and older material. The class-hour values are identical
 * across both — only the labels move. Keying on hours instead of numerals
 * sidesteps the ambiguity entirely.
 *
 * @see displayCategoryLabels in ./languages for rendering both schemes.
 */
export type FsiTier =
  /** ~600–750 hours. Languages closely related to English. */
  | 'similar'
  /** ~900 hours. */
  | 'moderate'
  /** ~1100 hours. "Hard languages" — significant linguistic/cultural distance. */
  | 'hard'
  /** ~2200 hours. "Super-hard languages". */
  | 'super-hard';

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
   * FSI class hours to ILR Speaking-3 / Reading-3 ("General Professional
   * Proficiency"). This is the baseline everything else scales from.
   */
  baselineHours: number;
  tier: FsiTier;
  /**
   * True when FSI marks the language as usually harder than others sharing
   * its tier. Adds a modest penalty; see ./estimate.
   */
  harderWithinTier: boolean;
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
  /** Multiplier from being marked harder within its tier. */
  withinTierFactor: number;
};

export type Estimate = {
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
