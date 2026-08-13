/**
 * Inverse problems on top of `estimate()`.
 *
 * `estimate()` answers "given this pace, how long?". The tools ask the other
 * two forms of the same question:
 *
 *   solveDailyMinutes  — given a deadline, what pace does it take?
 *   solveReachableLevel — given a pace and a deadline, how far do I get?
 *
 * Both are derived from `estimate()` rather than reimplementing the model, so
 * a change to any factor moves every tool at once. Nothing here has its own
 * idea of how long a language takes.
 *
 * The honest-answer rule from CLAUDE.md applies with more force here than on
 * the calculator, because a deadline makes "no" a real answer. Both functions
 * can return a verdict of impossible, and callers must render it rather than
 * showing a number that implies otherwise.
 */

import { estimate } from './estimate';
import { getLanguage } from './languages';
import { CEFR_LEVELS, cefrRank } from './proficiency';
import { explainRelatedLanguages } from './related-languages';
import type {
  CefrLevel,
  Estimate,
  EstimateInput,
  Language,
  StudyMethod,
} from './types';

const WEEKS_PER_MONTH = 52 / 12;

/**
 * The point at which a daily figure stops describing something a person fits
 * around a life.
 *
 * Set at FSI's own full-time load — about five hours of class a day, plus
 * homework. Past that the arithmetic is still correct and the plan is not a
 * plan, so the tools say so rather than printing the number alone.
 *
 * This was 8 and that was too generous: Japanese to B2 in a year came back as
 * "450 minutes a day" presented as an ordinary answer. Seven and a half hours
 * a day for a year is not an ordinary answer.
 */
export const IMPLAUSIBLE_HOURS_PER_DAY = 5;

export type DeadlineInput = Omit<
  EstimateInput,
  'minutesPerDay' | 'daysPerWeek'
> & {
  /** Calendar months available. */
  months: number;
  /** Days per week the learner will actually study, 1-7. */
  daysPerWeek: number;
};

export type DailyMinutesResult = {
  estimate: Estimate;
  /** Minutes per day required, rounded up to the next 5. Null when no figure applies. */
  minutesPerDay: number | null;
  hoursPerWeek: number | null;
  /**
   * - 'ok'          — a sane daily figure exists
   * - 'punishing'   — arithmetically fine, past what a person sustains
   * - 'unreachable' — the method cannot reach this level at any pace
   */
  verdict: 'ok' | 'punishing' | 'unreachable';
};

/**
 * How much daily study a deadline demands.
 *
 * Total hours do not depend on pace, so this is a division — but the two
 * non-numeric outcomes are the point of the function. A method that tops out
 * below the target has no answer at any pace, and returning a large number
 * there would be a lie dressed as arithmetic.
 */
export function solveDailyMinutes(input: DeadlineInput): DailyMinutesResult {
  if (input.months <= 0) throw new RangeError('months must be greater than 0');
  if (input.daysPerWeek < 1 || input.daysPerWeek > 7) {
    throw new RangeError('daysPerWeek must be between 1 and 7');
  }

  // Pace is irrelevant to total hours; any valid pace produces the same
  // estimate. Passing a placeholder keeps this honest to the one model.
  const result = estimate({ ...input, minutesPerDay: 60, daysPerWeek: input.daysPerWeek });

  if (!result.reachable) {
    return { estimate: result, minutesPerDay: null, hoursPerWeek: null, verdict: 'unreachable' };
  }

  const hoursPerWeek = result.totalHours / (input.months * WEEKS_PER_MONTH);
  const rawMinutes = (hoursPerWeek / input.daysPerWeek) * 60;
  const minutesPerDay = Math.ceil(rawMinutes / 5) * 5;

  return {
    estimate: result,
    minutesPerDay,
    hoursPerWeek: Math.round(hoursPerWeek * 10) / 10,
    verdict:
      minutesPerDay / 60 > IMPLAUSIBLE_HOURS_PER_DAY ? 'punishing' : 'ok',
  };
}

export type PaceInput = Omit<EstimateInput, 'targetLevel'> & {
  /** Calendar months available. */
  months: number;
  /** The level the learner is hoping for. */
  hopedFor: CefrLevel;
};

export type ReachableLevelResult = {
  /** Highest level reachable in the window at this pace. Null if none is. */
  reached: CefrLevel | null;
  /** True when `reached` is at least `hopedFor`. */
  meetsHope: boolean;
  /** Study hours the window actually contains. */
  budgetHours: number;
  /** Hours the hoped-for level needs. */
  neededHours: number;
  /** The estimate for the hoped-for level, for context and caveats. */
  estimate: Estimate;
  /** Set when the method itself is the binding constraint, not the time. */
  methodCeiling: CefrLevel;
  /**
   * When `reached` is null, how far through the first level the window gets,
   * 0-1. Short windows fail to complete even A1 — Cambridge's published bands
   * put A2 at 180-200 cumulative hours, so ninety-odd for A1 — and "nothing"
   * is a worse answer than "about two thirds of the way to A1". Null when a
   * level was reached, since the field has nothing to add.
   */
  progressToFirstLevel: number | null;
  /**
   * Months the hoped-for level would take at this pace, when it is reachable
   * at all. Null when the method tops out below it — no amount of months helps.
   */
  monthsNeeded: number | null;
};

/**
 * What a fixed window at a fixed pace actually buys.
 *
 * Answers "can I learn Spanish in 3 months" without dodging: it names the
 * level you would reach, not a hedge about individual variation.
 */
export function solveReachableLevel(input: PaceInput): ReachableLevelResult {
  if (input.months <= 0) throw new RangeError('months must be greater than 0');

  const forHope = estimate({ ...input, targetLevel: input.hopedFor });
  const budgetHours =
    (input.minutesPerDay / 60) * input.daysPerWeek * input.months * WEEKS_PER_MONTH;

  // Walk down from the top: the highest level the budget covers AND the
  // method can actually deliver. Both constraints matter and they are
  // different — running out of time and hitting a method's ceiling are not
  // the same failure, and the UI says which one it was.
  let reached: CefrLevel | null = null;
  for (const level of [...CEFR_LEVELS].reverse()) {
    const at = estimate({ ...input, targetLevel: level });
    if (at.reachable && at.totalHours <= budgetHours) {
      reached = level;
      break;
    }
  }

  const firstLevel = estimate({ ...input, targetLevel: CEFR_LEVELS[0] });

  return {
    reached,
    meetsHope: reached !== null && cefrRank(reached) >= cefrRank(input.hopedFor),
    budgetHours: Math.round(budgetHours),
    neededHours: forHope.totalHours,
    estimate: forHope,
    methodCeiling: forHope.ceiling,
    monthsNeeded: forHope.reachable ? forHope.months : null,
    progressToFirstLevel:
      reached === null
        ? Math.min(1, budgetHours / firstLevel.totalHours)
        : null,
  };
}

export type BoostResult = {
  /** Hours with the known languages applied. */
  withKnown: number;
  /** Hours for a learner starting from English alone. */
  fromScratch: number;
  /** Hours the head start is worth. Zero when there is none. */
  hoursSaved: number;
  /** The multiplier itself, e.g. 0.85. */
  factor: number;
  /** Why — the model's own explanation of which relationship applied. */
  reasons: string[];
};

/**
 * What already speaking something is worth, in hours rather than adjectives.
 *
 * Deliberately reports zero rather than rounding a negligible relationship up
 * to something encouraging. "Knowing Russian makes German 8% faster" is true
 * and mostly useless, and the number says that better than prose would.
 */
export function solveKnownLanguageBoost(input: EstimateInput): BoostResult {
  const withKnown = estimate(input);
  const fromScratch = estimate({ ...input, knownLanguageCodes: [] });

  const target = getLanguage(input.languageCode)!;
  const known = input.knownLanguageCodes
    .map((c) => getLanguage(c))
    .filter((l): l is Language => l !== undefined);

  return {
    withKnown: withKnown.totalHours,
    fromScratch: fromScratch.totalHours,
    hoursSaved: Math.max(0, fromScratch.totalHours - withKnown.totalHours),
    factor: withKnown.breakdown.relatedLanguageFactor,
    reasons: explainRelatedLanguages(known, target),
  };
}

/** Method labels a tool can offer, in the order the calculator uses. */
export type { StudyMethod };
