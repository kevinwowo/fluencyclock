/**
 * Reduction for already speaking a language related to the target.
 *
 * This is the largest single gap in every competing calculator: a Spanish
 * speaker learning Portuguese is not doing the same amount of work as a
 * monolingual English speaker learning Portuguese, and no tool we surveyed
 * accounts for it.
 *
 * ESTIMATE throughout. Empirical third-language research documents
 * cross-linguistic influence, including effects of structural similarity, but
 * it does not publish transferable hours-saved coefficients for these pairs.
 * Values below are model assumptions, not measurements.
 */

import type { Language, Provenance, Script } from './types';

export const RELATED_LANGUAGE_PROVENANCE: Provenance = {
  confidence: 'estimate',
  sourceUrl:
    'https://www.sciencedirect.com/science/article/pii/S2405844024022333',
  fetchedAt: '2026-09-01',
  basis:
    'An empirical third-language study found cross-linguistic influence and ' +
    'reported structural similarity as more predictive than broad typological ' +
    'proximity in its tasks. It supplies no hours-saved coefficient for our ' +
    'pairs. The discounts here are explicit model assumptions: shared branch ' +
    'gets the largest reduction, shared script a smaller one, and the total ' +
    'is capped.',
};

/** Same family AND same branch — Spanish → Portuguese, Russian → Polish. */
const SAME_BRANCH_FACTOR = 0.7;

/** Same family, different branch — Spanish → German (both Indo-European). */
const SAME_FAMILY_FACTOR = 0.92;

/**
 * Unrelated languages that nonetheless share a demanding script.
 *
 * The motivating case is Japanese → Chinese: kanji and hanzi overlap heavily,
 * and for a super-hard language the writing system is a large share of the
 * total cost. Applies to non-Latin scripts only — sharing the Latin alphabet
 * is not an advantage worth modelling.
 */
const SHARED_SCRIPT_FACTOR = 0.85;

/**
 * Floor on the combined reduction. Knowing four Romance languages does not
 * make the fifth free, and multiplying factors without a cap would imply it.
 */
const MAX_TOTAL_REDUCTION = 0.6;

/**
 * Scripts collapsed to the writing system they actually share characters
 * with. Japanese kanji *are* Han characters, so a Japanese speaker has
 * already paid a large part of the cost of Chinese reading even though the
 * two languages are unrelated and their `script` values differ.
 *
 * Anything absent maps to itself.
 */
const SCRIPT_GROUP: Partial<Record<Script, string>> = {
  han: 'han',
  'kana-kanji': 'han',
};

/**
 * Scripts that carry no meaningful transfer advantage. Sharing the Latin
 * alphabet tells you nothing — Swahili and Turkish both use it and neither
 * helps with the other.
 */
const UNREMARKABLE_SCRIPTS = new Set<Script>(['latin']);

function scriptGroup(script: Script): string {
  return SCRIPT_GROUP[script] ?? script;
}

/**
 * Pairs that transfer heavily despite sharing neither family nor script.
 *
 * Family and script catch most of the effect, and missed the single most
 * useful case in this whole model: Japanese and Korean. They are unrelated by
 * descent and write nothing alike, yet a Japanese speaker learning Korean is
 * doing dramatically less work than a monolingual English speaker — near
 * identical SOV syntax, agglutinative morphology, topic marking, parallel
 * honorific systems, and a large shared layer of Sino-xenic vocabulary.
 *
 * Keyed by sorted code pair. ESTIMATE, like everything else here, and kept
 * deliberately short: this table is for effects that are well attested and
 * large, not for every pair with something in common.
 */
const TYPOLOGICAL_PAIRS: Record<string, { factor: number; why: string }> = {
  'ja|ko': {
    factor: 0.75,
    why: 'near identical sentence structure, agglutinative grammar, parallel honorific systems, and a shared layer of Sino-Japanese/Sino-Korean vocabulary',
  },
  'ko|zh': {
    // Vocabulary only — the grammars could hardly be less alike, and hangul
    // shares nothing with Han characters.
    factor: 0.88,
    why: 'a large layer of Sino-Korean vocabulary, so many words are already familiar even though the grammar and script are not',
  },
};

function typologicalPair(a: string, b: string) {
  return TYPOLOGICAL_PAIRS[[a, b].sort().join('|')];
}

function pairFactor(known: Language, target: Language): number {
  if (known.code === target.code) return 1;

  // Checked first: a documented typological pair beats the generic rules,
  // which would score these two as unrelated.
  const typological = typologicalPair(known.code, target.code);
  if (typological) return typological.factor;

  if (
    known.family === target.family &&
    known.branch &&
    target.branch &&
    known.branch === target.branch
  ) {
    return SAME_BRANCH_FACTOR;
  }

  if (known.family === target.family) {
    return SAME_FAMILY_FACTOR;
  }

  if (
    !UNREMARKABLE_SCRIPTS.has(target.script) &&
    scriptGroup(known.script) === scriptGroup(target.script)
  ) {
    return SHARED_SCRIPT_FACTOR;
  }

  return 1;
}

/**
 * Combined multiplier for every language the learner already speaks.
 *
 * Each additional language contributes at half the strength of the previous
 * one, because the transfer they offer overlaps rather than accumulating —
 * knowing both Spanish and Italian does not help with Portuguese twice.
 */
export function relatedLanguageFactor(
  known: Language[],
  target: Language
): number {
  const factors = known
    .map((k) => pairFactor(k, target))
    .filter((f) => f < 1)
    .sort((a, b) => a - b);

  let combined = 1;
  factors.forEach((factor, index) => {
    const strength = 1 / 2 ** index;
    combined *= 1 - (1 - factor) * strength;
  });

  return Math.max(MAX_TOTAL_REDUCTION, combined);
}

/** Human-readable explanation of why a reduction was applied, for the UI. */
export function explainRelatedLanguages(
  known: Language[],
  target: Language
): string[] {
  return known
    .map((k) => ({ k, factor: pairFactor(k, target) }))
    .filter(({ factor }) => factor < 1)
    .map(({ k, factor }) => {
      const pct = Math.round((1 - factor) * 100);
      const typological = typologicalPair(k.code, target.code);
      if (typological) {
        return `This model assigns an estimated ${pct}% reduction because ${k.name} and ${target.name}, though unrelated by descent, share ${typological.why}.`;
      }
      if (factor === SAME_BRANCH_FACTOR) {
        return `This model assigns an estimated ${pct}% reduction because ${k.name} and ${target.name} are both ${k.branch} languages and share vocabulary and grammar.`;
      }
      if (factor === SAME_FAMILY_FACTOR) {
        return `This model assigns an estimated ${pct}% reduction because ${k.name} and ${target.name} are both ${k.family} languages.`;
      }
      return `This model assigns an estimated ${pct}% reduction because ${k.name} and ${target.name} use the same writing system.`;
    });
}
