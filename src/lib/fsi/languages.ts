/**
 * FSI class-hour baselines by language.
 *
 * All hour figures target ILR Speaking-3 / Reading-3 ("General Professional
 * Proficiency") under FSI conditions: small-group intensive instruction with
 * qualified native instructors, plus homework. They are NOT app-hours — see
 * ./methods for the conversion.
 *
 * Scope note: this file ships only languages whose tier is consistently
 * reported across independent reproductions of the State Department chart.
 * The long tail is deliberately absent rather than guessed; adding a language
 * requires a source, not a plausible neighbour. See docs/CLAUDE.md → data
 * integrity.
 */

import type { FsiTier, Language, Provenance } from './types';

const FSI_SOURCE = 'https://www.state.gov/foreign-language-training/';
const FETCHED_AT = '2026-08-07';

/**
 * The State Department publishes the categories as an image chart, so the
 * per-language assignments below come from independent reproductions that
 * agree with each other and with the official hour bands. Hour bands
 * themselves are official.
 */
const REPRODUCED: Provenance = {
  confidence: 'widely-reproduced',
  sourceUrl: FSI_SOURCE,
  fetchedAt: FETCHED_AT,
  basis:
    'Hour bands are official (State Dept). Per-language tier assignment is ' +
    'taken from independent reproductions of the FSI chart that agree with ' +
    'one another.',
};

/** Official hour bands per tier. These are the numbers State publishes. */
export const TIER_HOURS: Record<FsiTier, number> = {
  similar: 600,
  moderate: 900,
  hard: 1100,
  'super-hard': 2200,
};

/**
 * Both numbering schemes in circulation, for display only. Never branch on
 * these — branch on `tier` or on hours.
 *
 * The four-category scheme is what state.gov currently shows; the
 * five-category scheme is what most community sources and older material use.
 */
export const DISPLAY_CATEGORY_LABELS: Record<
  FsiTier,
  { fourTier: string; fiveTier: string }
> = {
  similar: { fourTier: 'Category I', fiveTier: 'Category I' },
  moderate: { fourTier: 'Category II', fiveTier: 'Category III' },
  hard: { fourTier: 'Category III', fiveTier: 'Category IV' },
  'super-hard': { fourTier: 'Category IV', fiveTier: 'Category V' },
};

function lang(
  code: string,
  name: string,
  tier: FsiTier,
  script: Language['script'],
  family: string,
  opts: {
    branch?: string;
    hours?: number;
    harderWithinTier?: boolean;
  } = {}
): Language {
  return {
    code,
    name,
    tier,
    script,
    family,
    branch: opts.branch,
    baselineHours: opts.hours ?? TIER_HOURS[tier],
    harderWithinTier: opts.harderWithinTier ?? false,
    provenance: REPRODUCED,
  };
}

export const LANGUAGES: Language[] = [
  // ---- similar (600–750 h) ----
  lang('es', 'Spanish', 'similar', 'latin', 'indo-european', {
    branch: 'romance',
  }),
  lang('it', 'Italian', 'similar', 'latin', 'indo-european', {
    branch: 'romance',
  }),
  lang('pt', 'Portuguese', 'similar', 'latin', 'indo-european', {
    branch: 'romance',
  }),
  lang('ro', 'Romanian', 'similar', 'latin', 'indo-european', {
    branch: 'romance',
  }),
  // French is consistently reported at the top of the band (30 weeks / 750 h)
  // rather than the 24-week floor the other Category I languages sit at.
  lang('fr', 'French', 'similar', 'latin', 'indo-european', {
    branch: 'romance',
    hours: 750,
  }),
  lang('nl', 'Dutch', 'similar', 'latin', 'indo-european', {
    branch: 'germanic',
  }),
  lang('da', 'Danish', 'similar', 'latin', 'indo-european', {
    branch: 'germanic',
  }),
  lang('no', 'Norwegian', 'similar', 'latin', 'indo-european', {
    branch: 'germanic',
  }),
  lang('sv', 'Swedish', 'similar', 'latin', 'indo-european', {
    branch: 'germanic',
  }),

  // ---- moderate (900 h) ----
  lang('de', 'German', 'moderate', 'latin', 'indo-european', {
    branch: 'germanic',
  }),
  lang('id', 'Indonesian', 'moderate', 'latin', 'austronesian'),
  lang('ms', 'Malay', 'moderate', 'latin', 'austronesian'),
  lang('sw', 'Swahili', 'moderate', 'latin', 'niger-congo'),

  // ---- hard (1100 h) ----
  lang('ru', 'Russian', 'hard', 'cyrillic', 'indo-european', {
    branch: 'slavic',
  }),
  lang('pl', 'Polish', 'hard', 'latin', 'indo-european', { branch: 'slavic' }),
  lang('cs', 'Czech', 'hard', 'latin', 'indo-european', { branch: 'slavic' }),
  lang('uk', 'Ukrainian', 'hard', 'cyrillic', 'indo-european', {
    branch: 'slavic',
  }),
  lang('el', 'Greek', 'hard', 'greek', 'indo-european', { branch: 'hellenic' }),
  lang('he', 'Hebrew', 'hard', 'hebrew', 'afro-asiatic', { branch: 'semitic' }),
  lang('hi', 'Hindi', 'hard', 'devanagari', 'indo-european', {
    branch: 'indo-aryan',
  }),
  lang('fa', 'Persian', 'hard', 'arabic', 'indo-european', {
    branch: 'iranian',
  }),
  lang('tr', 'Turkish', 'hard', 'latin', 'turkic'),
  lang('vi', 'Vietnamese', 'hard', 'latin', 'austroasiatic', {
    harderWithinTier: true,
  }),
  lang('th', 'Thai', 'hard', 'thai', 'kra-dai', { harderWithinTier: true }),
  lang('fi', 'Finnish', 'hard', 'latin', 'uralic', { harderWithinTier: true }),
  lang('hu', 'Hungarian', 'hard', 'latin', 'uralic', {
    harderWithinTier: true,
  }),
  lang('tl', 'Tagalog', 'hard', 'latin', 'austronesian'),

  // ---- super-hard (2200 h) ----
  lang('zh', 'Mandarin Chinese', 'super-hard', 'han', 'sino-tibetan', {
    branch: 'sinitic',
  }),
  lang('yue', 'Cantonese', 'super-hard', 'han', 'sino-tibetan', {
    branch: 'sinitic',
  }),
  // Japanese is the one language FSI singles out as harder than the rest of
  // the super-hard group.
  lang('ja', 'Japanese', 'super-hard', 'kana-kanji', 'japonic', {
    harderWithinTier: true,
  }),
  lang('ko', 'Korean', 'super-hard', 'hangul', 'koreanic'),
  lang('ar', 'Arabic', 'super-hard', 'arabic', 'afro-asiatic', {
    branch: 'semitic',
  }),
];

const BY_CODE = new Map(LANGUAGES.map((l) => [l.code, l]));

export function getLanguage(code: string): Language | undefined {
  return BY_CODE.get(code);
}

export function listLanguages(): Language[] {
  return [...LANGUAGES].sort((a, b) => a.name.localeCompare(b.name));
}
