/**
 * Study-method efficiency, and the level each method can actually reach.
 *
 * FSI hours assume FSI conditions: small-group intensive instruction from
 * qualified native instructors, with homework, five days a week. Almost
 * nobody reading this site studies that way, so quoting raw FSI hours at an
 * app user is the single most common error in this category of content.
 *
 * Two adjustments follow from that:
 *
 *   1. a multiplier — the same milestone takes more hours by weaker methods
 *   2. a CEILING — some methods cannot reach some levels at any hour count
 *
 * The ceiling matters more than the multiplier and no competitor states it.
 * Telling someone that no quantity of app time will produce C1 is true, and
 * it is the most useful thing this calculator says.
 */

import { cefrRank } from './proficiency';
import type { CefrLevel, Provenance, StudyMethod } from './types';

export type MethodProfile = {
  method: StudyMethod;
  label: string;
  /**
   * Hours multiplier at A1, where the method's weaknesses barely bite.
   * 1.0 is FSI-equivalent.
   */
  factorLow: number;
  /** Hours multiplier at C1 and above, where they bite hardest. */
  factorHigh: number;
  /** Highest CEFR level this method can plausibly produce on its own. */
  ceiling: CefrLevel;
  /** Shown with the result whenever this method is selected. */
  note: string;
};

/**
 * ESTIMATE, all of it. No published study assigns coefficients to these
 * categories; the values below are reasoned from what each method does and
 * does not provide — corrective feedback, forced output, and unpredictable
 * input being the three that matter most.
 *
 * The low/high split exists because a single multiplier misprices both ends.
 * An app's weakness is that it never makes you produce language under
 * pressure and never corrects you — which barely matters while you are
 * learning your first few hundred words, and matters enormously at B2.
 * Immersion runs the other way: awkward at the start, unbeatable later.
 *
 * Prior art: procalculator.co.uk applies a flat 1.6 multiplier for all
 * self-study. We keep ~1.6 as the high end of structured self-study and
 * separate app-only out, because the two are not the same activity.
 */
export const METHOD_PROFILES: Record<StudyMethod, MethodProfile> = {
  'intensive-class': {
    method: 'intensive-class',
    label: 'Intensive class (FSI-style)',
    factorLow: 1.0,
    factorHigh: 1.0,
    ceiling: 'C2',
    note:
      'This is the baseline FSI measures: small-group intensive instruction ' +
      'with qualified instructors, plus homework.',
  },
  tutor: {
    method: 'tutor',
    label: '1-on-1 tutor',
    factorLow: 1.05,
    factorHigh: 1.05,
    ceiling: 'C2',
    note:
      'Per hour, 1-on-1 is close to intensive class — more speaking time, ' +
      'less peer input. Assumes regular lessons plus homework between them.',
  },
  'structured-self-study': {
    method: 'structured-self-study',
    label: 'Structured self-study course',
    factorLow: 1.25,
    factorHigh: 1.7,
    ceiling: 'C1',
    note:
      'A serious textbook or audio programme worked through properly. Fine ' +
      'early on; the gap widens higher up, because nobody corrects your ' +
      'errors as they form.',
  },
  'app-only': {
    method: 'app-only',
    label: 'App only',
    factorLow: 1.3,
    factorHigh: 3.5,
    ceiling: 'B1',
    note:
      'Apps are efficient for early vocabulary and basic patterns, and get ' +
      'steadily worse from there: they are recognition-heavy, so you pick ' +
      'the right answer far more often than you produce language under ' +
      'pressure. Genuinely hard to push past B1 with alone.',
  },
  immersion: {
    method: 'immersion',
    label: 'Living in-country',
    factorLow: 0.9,
    factorHigh: 0.75,
    ceiling: 'C2',
    note:
      'Assumes daily unavoidable use of the language, not merely being ' +
      'physically present. Slightly awkward at the very beginning, then the ' +
      'fastest route there is. Living abroad inside an English-speaking ' +
      'bubble behaves like app-only, not like this.',
  },
};

/**
 * Method multiplier at a given target level.
 *
 * Interpolates linearly between `factorLow` (A1) and `factorHigh` (C1),
 * holding flat above C1 — nothing in the model claims to know how these
 * methods behave at C2, and extrapolating would invent precision.
 */
export function methodFactorFor(
  profile: MethodProfile,
  target: CefrLevel
): number {
  const span = cefrRank('C1') - cefrRank('A1');
  const position = (cefrRank(target) - cefrRank('A1')) / span;
  const t = Math.min(1, Math.max(0, position));
  return profile.factorLow + (profile.factorHigh - profile.factorLow) * t;
}

export const METHOD_PROVENANCE: Provenance = {
  confidence: 'estimate',
  sourceUrl: 'https://www.state.gov/foreign-language-training/',
  fetchedAt: '2026-08-07',
  basis:
    'Reasoned from what each method provides — corrective feedback, forced ' +
    'output, unpredictable input — relative to the FSI classroom the hour ' +
    'baselines were measured in. No published research assigns coefficients ' +
    'to these categories.',
};

export function getMethodProfile(method: StudyMethod): MethodProfile {
  return METHOD_PROFILES[method];
}

export function listMethods(): MethodProfile[] {
  return Object.values(METHOD_PROFILES);
}
