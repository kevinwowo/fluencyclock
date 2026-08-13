/**
 * URL encoding for a calculator run.
 *
 * Results live at a shareable URL rather than in component state, for three
 * reasons: a Reddit comment can link to a specific answer, the page renders
 * server-side with no hydration flash, and the same string becomes the
 * `profile` fingerprint on every outbound click.
 *
 * Parsing is total — it never throws and never trusts the query string.
 * Anything unrecognised falls back to a documented default, because a
 * mangled shared link should still show a sensible page rather than an error.
 */

import { getLanguage } from './languages';
import { METHOD_PROFILES } from './methods';
import { CEFR_LEVELS } from './proficiency';
import type { CefrLevel, EstimateInput, StudyMethod } from './types';

export const DEFAULTS = {
  languageCode: 'zh',
  targetLevel: 'B1' as CefrLevel,
  method: 'structured-self-study' as StudyMethod,
  minutesPerDay: 30,
  daysPerWeek: 5,
} as const;

const MIN_MINUTES = 5;
const MAX_MINUTES = 600;
const MAX_BUDGET = 10_000;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function readInt(raw: string | null, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function parseEstimateParams(params: URLSearchParams): EstimateInput {
  const languageCode = getLanguage(params.get('lang') ?? '')
    ? params.get('lang')!
    : DEFAULTS.languageCode;

  const rawTarget = (params.get('to') ?? '').toUpperCase() as CefrLevel;
  const targetLevel = CEFR_LEVELS.includes(rawTarget)
    ? rawTarget
    : DEFAULTS.targetLevel;

  const rawMethod = params.get('via') as StudyMethod;
  const method =
    rawMethod && rawMethod in METHOD_PROFILES ? rawMethod : DEFAULTS.method;

  // Known languages arrive either comma-separated (from a shared link) or as
  // repeated params (from the checkbox form). Accept both. Unknown codes are
  // dropped rather than rejected, then deduped and capped — a link carrying
  // fifty of them is not a user.
  const known = params
    .getAll('known')
    .flatMap((value) => value.split(','))
    .map((code) => code.trim())
    .filter((code) => code && getLanguage(code));
  const knownLanguageCodes = [...new Set(known)].slice(0, 5);

  const rawBudget = params.get('budget');
  const monthlyBudgetUsd =
    rawBudget === null
      ? undefined
      : clamp(readInt(rawBudget, 0), 0, MAX_BUDGET);

  return {
    languageCode,
    knownLanguageCodes,
    targetLevel,
    method,
    minutesPerDay: clamp(
      readInt(params.get('min'), DEFAULTS.minutesPerDay),
      MIN_MINUTES,
      MAX_MINUTES
    ),
    daysPerWeek: clamp(readInt(params.get('days'), DEFAULTS.daysPerWeek), 1, 7),
    monthlyBudgetUsd,
  };
}

export function buildEstimateParams(input: EstimateInput): URLSearchParams {
  const params = new URLSearchParams({
    lang: input.languageCode,
    to: input.targetLevel,
    via: input.method,
    min: String(input.minutesPerDay),
    days: String(input.daysPerWeek),
  });
  if (input.knownLanguageCodes.length) {
    params.set('known', input.knownLanguageCodes.join(','));
  }
  if (input.monthlyBudgetUsd !== undefined) {
    params.set('budget', String(input.monthlyBudgetUsd));
  }
  return params;
}

/** Budget bucket used in the click fingerprint — a band, never an exact figure. */
export function budgetBand(monthlyBudgetUsd?: number): string | undefined {
  if (monthlyBudgetUsd === undefined) return undefined;
  if (monthlyBudgetUsd === 0) return 'free';
  if (monthlyBudgetUsd <= 25) return '1-25';
  if (monthlyBudgetUsd <= 75) return '26-75';
  if (monthlyBudgetUsd <= 200) return '76-200';
  return '200+';
}
