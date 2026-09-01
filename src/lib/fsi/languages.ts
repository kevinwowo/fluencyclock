/**
 * NFATC class-hour baselines by language.
 *
 * Model v2 follows the current National Foreign Affairs Training Center page.
 * Its endpoint is an integrated ILR 3 in Speaking + Listening. The published
 * values are class hours under intensive instruction, not total programme
 * workload and not app hours — see ./methods for the estimated conversions.
 *
 * The source says its Category III list is not exhaustive. This file is more
 * conservative: a language ships only when the current page names it. An old
 * reproduction is not enough to present a current official baseline.
 */

import type {
  FsiBaselineKind,
  FsiTier,
  Language,
  Provenance,
} from './types';

const FSI_SOURCE =
  'https://www.state.gov/national-foreign-affairs-training-center/foreign-language-training/';
const FETCHED_AT = '2026-09-01';

/** The source contract for every v2 estimate. Do not change without a migration. */
export const FSI_MODEL = {
  version: 'nfatc-integrated-ilr3-v2',
  sourceUrl: FSI_SOURCE,
  sourceModifiedAt: '2026-01-21T16:08:34Z',
  fetchedAt: FETCHED_AT,
  target: 'integrated ILR 3 (Speaking + Listening)',
  weeklySchedule: { classHours: 23, selfStudyHours: 17 },
  note:
    'Category IV explicitly says 2,200 class hours for 88 weeks even though ' +
    'the page also describes a typical week as 23 class hours. The model ' +
    'preserves the explicit 2,200 rather than recomputing it.',
} as const;

/** Current official class-hour ranges. Category I is genuinely a range. */
export const TIER_HOUR_RANGES: Record<
  FsiTier,
  { min: number; max: number }
> = {
  similar: { min: 552, max: 690 },
  moderate: { min: 828, max: 828 },
  hard: { min: 1012, max: 1012 },
  'super-hard': { min: 2200, max: 2200 },
};

/**
 * Current NFATC labels and the legacy five-category labels still seen online.
 * The legacy labels are for reconciliation only; model v2 never branches on
 * them and never substitutes the older 600/900/1,100 hour values.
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
    hours: number;
    weeks: number;
    baselineKind?: FsiBaselineKind;
    branch?: string;
  }
): Language {
  const baselineKind = opts.baselineKind ?? 'official-explicit';
  const provenance: Provenance = {
    confidence:
      baselineKind === 'derived-from-official'
        ? 'derived-from-official'
        : 'official',
    sourceUrl: FSI_SOURCE,
    fetchedAt: FETCHED_AT,
    basis:
      baselineKind === 'derived-from-official'
        ? `${name} is listed at ${opts.weeks} weeks; the same page states a ` +
          `typical week has 23 class hours, so ${opts.weeks} × 23 = ${opts.hours}.`
        : `${name} is listed in a category for which the current NFATC page ` +
          `publishes ${opts.weeks} weeks and ${opts.hours} class hours.`,
  };

  return {
    code,
    name,
    tier,
    script,
    family,
    branch: opts.branch,
    baselineHours: opts.hours,
    baselineWeeks: opts.weeks,
    baselineKind,
    provenance,
  };
}

const DERIVED = 'derived-from-official' as const;

export const LANGUAGES: Language[] = [
  // Category I: 24–30 weeks / 552–690 class hours.
  lang('es', 'Spanish', 'similar', 'latin', 'indo-european', {
    branch: 'romance', hours: 690, weeks: 30, baselineKind: DERIVED,
  }),
  lang('it', 'Italian', 'similar', 'latin', 'indo-european', {
    branch: 'romance', hours: 552, weeks: 24, baselineKind: DERIVED,
  }),
  lang('pt', 'Portuguese', 'similar', 'latin', 'indo-european', {
    branch: 'romance', hours: 552, weeks: 24, baselineKind: DERIVED,
  }),
  lang('ro', 'Romanian', 'similar', 'latin', 'indo-european', {
    branch: 'romance', hours: 552, weeks: 24, baselineKind: DERIVED,
  }),
  lang('fr', 'French', 'similar', 'latin', 'indo-european', {
    branch: 'romance', hours: 690, weeks: 30, baselineKind: DERIVED,
  }),
  lang('nl', 'Dutch', 'similar', 'latin', 'indo-european', {
    branch: 'germanic', hours: 552, weeks: 24, baselineKind: DERIVED,
  }),
  lang('da', 'Danish', 'similar', 'latin', 'indo-european', {
    branch: 'germanic', hours: 552, weeks: 24, baselineKind: DERIVED,
  }),
  lang('no', 'Norwegian', 'similar', 'latin', 'indo-european', {
    branch: 'germanic', hours: 552, weeks: 24, baselineKind: DERIVED,
  }),
  lang('sv', 'Swedish', 'similar', 'latin', 'indo-european', {
    branch: 'germanic', hours: 552, weeks: 24, baselineKind: DERIVED,
  }),

  // Category II: approximately 36 weeks / 828 class hours.
  lang('de', 'German', 'moderate', 'latin', 'indo-european', {
    branch: 'germanic', hours: 828, weeks: 36,
  }),
  lang('id', 'Indonesian', 'moderate', 'latin', 'austronesian', {
    hours: 828, weeks: 36,
  }),
  lang('ms', 'Malay', 'moderate', 'latin', 'austronesian', {
    hours: 828, weeks: 36,
  }),
  lang('sw', 'Swahili', 'moderate', 'latin', 'niger-congo', {
    hours: 828, weeks: 36,
  }),

  // Category III: approximately 44 weeks / 1,012 class hours.
  lang('ru', 'Russian', 'hard', 'cyrillic', 'indo-european', {
    branch: 'slavic', hours: 1012, weeks: 44,
  }),
  lang('pl', 'Polish', 'hard', 'latin', 'indo-european', {
    branch: 'slavic', hours: 1012, weeks: 44,
  }),
  lang('cs', 'Czech', 'hard', 'latin', 'indo-european', {
    branch: 'slavic', hours: 1012, weeks: 44,
  }),
  lang('uk', 'Ukrainian', 'hard', 'cyrillic', 'indo-european', {
    branch: 'slavic', hours: 1012, weeks: 44,
  }),
  lang('el', 'Greek', 'hard', 'greek', 'indo-european', {
    branch: 'hellenic', hours: 1012, weeks: 44,
  }),
  lang('he', 'Hebrew', 'hard', 'hebrew', 'afro-asiatic', {
    branch: 'semitic', hours: 1012, weeks: 44,
  }),
  lang('hi', 'Hindi', 'hard', 'devanagari', 'indo-european', {
    branch: 'indo-aryan', hours: 1012, weeks: 44,
  }),
  lang('fa', 'Persian', 'hard', 'arabic', 'indo-european', {
    branch: 'iranian', hours: 1012, weeks: 44,
  }),
  lang('tr', 'Turkish', 'hard', 'latin', 'turkic', {
    hours: 1012, weeks: 44,
  }),
  lang('vi', 'Vietnamese', 'hard', 'latin', 'austroasiatic', {
    hours: 1012, weeks: 44,
  }),
  lang('th', 'Thai', 'hard', 'thai', 'kra-dai', {
    hours: 1012, weeks: 44,
  }),
  lang('fi', 'Finnish', 'hard', 'latin', 'uralic', {
    hours: 1012, weeks: 44,
  }),
  lang('hu', 'Hungarian', 'hard', 'latin', 'uralic', {
    hours: 1012, weeks: 44,
  }),

  // Category IV: 88 weeks / 2,200 class hours.
  lang('zh', 'Mandarin Chinese', 'super-hard', 'han', 'sino-tibetan', {
    branch: 'sinitic', hours: 2200, weeks: 88,
  }),
  lang('yue', 'Cantonese', 'super-hard', 'han', 'sino-tibetan', {
    branch: 'sinitic', hours: 2200, weeks: 88,
  }),
  lang('ja', 'Japanese', 'super-hard', 'kana-kanji', 'japonic', {
    hours: 2200, weeks: 88,
  }),
  lang('ko', 'Korean', 'super-hard', 'hangul', 'koreanic', {
    hours: 2200, weeks: 88,
  }),
  lang('ar', 'Arabic', 'super-hard', 'arabic', 'afro-asiatic', {
    branch: 'semitic', hours: 2200, weeks: 88,
  }),
];

const BY_CODE = new Map(LANGUAGES.map((language) => [language.code, language]));

export function getLanguage(code: string): Language | undefined {
  return BY_CODE.get(code);
}

export function listLanguages(): Language[] {
  return [...LANGUAGES].sort((a, b) => a.name.localeCompare(b.name));
}
