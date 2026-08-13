import { describe, expect, it } from 'vitest';

import { estimate } from './estimate';
import {
  IMPLAUSIBLE_HOURS_PER_DAY,
  solveDailyMinutes,
  solveKnownLanguageBoost,
  solveReachableLevel,
} from './solve';

/**
 * These are inverses of `estimate()`, so the tests that matter are round
 * trips: solve for a pace, feed that pace back in, and the deadline has to
 * come out again. A unit test on the arithmetic alone would pass just as
 * happily against a model that disagreed with the calculator.
 *
 * The second thing under test is the refusal to answer. M-007's lesson was
 * that relations and magnitudes need separate checks; the lesson here is that
 * "no honest number exists" is a result with its own correctness conditions.
 */

const BASE = {
  languageCode: 'es',
  knownLanguageCodes: [] as string[],
  method: 'tutor' as const,
};

describe('solveDailyMinutes', () => {
  it('round-trips through estimate()', () => {
    for (const months of [3, 12, 36]) {
      const solved = solveDailyMinutes({
        ...BASE,
        targetLevel: 'B2',
        months,
        daysPerWeek: 5,
      });
      expect(solved.minutesPerDay).not.toBeNull();

      const back = estimate({
        ...BASE,
        targetLevel: 'B2',
        minutesPerDay: solved.minutesPerDay!,
        daysPerWeek: 5,
      });
      // Rounding up to the next 5 minutes can only finish early, never late.
      expect(back.months, `${months}mo overshoots the deadline`).toBeLessThanOrEqual(months);

      // ...and it is the *smallest* 5-minute step that does — one step less
      // must fall short. This is the property that stops the solver quietly
      // padding its answer, and a flat percentage tolerance cannot express
      // it: at 35 min/day one step is 14% of the pace, at 200 it is 2.5%.
      //
      // Compared in hours, not months. `estimate()` rounds months to one
      // decimal, and at a three-month deadline a whole 5-minute step is
      // smaller than that rounding — testing through it would pass on a
      // solver that padded every answer.
      if (solved.minutesPerDay! > 5) {
        const oneStepLessHours =
          ((solved.minutesPerDay! - 5) / 60) * 5 * months * (52 / 12);
        expect(oneStepLessHours, `${months}mo answer is padded`).toBeLessThan(
          back.totalHours
        );
      }
    }
  });

  it('demands more per day when the deadline is shorter', () => {
    const near = solveDailyMinutes({ ...BASE, targetLevel: 'B1', months: 6, daysPerWeek: 5 });
    const far = solveDailyMinutes({ ...BASE, targetLevel: 'B1', months: 24, daysPerWeek: 5 });
    expect(near.minutesPerDay!).toBeGreaterThan(far.minutesPerDay!);
  });

  it('demands more per day when studying fewer days a week', () => {
    const few = solveDailyMinutes({ ...BASE, targetLevel: 'B1', months: 12, daysPerWeek: 2 });
    const many = solveDailyMinutes({ ...BASE, targetLevel: 'B1', months: 12, daysPerWeek: 7 });
    expect(few.minutesPerDay!).toBeGreaterThan(many.minutesPerDay!);
  });

  it('refuses to give a figure when the method cannot reach the level', () => {
    // The whole point of the tool. An app-only learner aiming at C1 must not
    // be handed a large number that implies enough hours would do it.
    const solved = solveDailyMinutes({
      ...BASE,
      method: 'app-only',
      targetLevel: 'C1',
      months: 24,
      daysPerWeek: 7,
    });
    expect(solved.verdict).toBe('unreachable');
    expect(solved.minutesPerDay).toBeNull();
    expect(solved.hoursPerWeek).toBeNull();
  });

  it('flags a figure that is arithmetically fine and humanly absurd', () => {
    // Mandarin to C1 in a month is real arithmetic and not a plan.
    const solved = solveDailyMinutes({
      ...BASE,
      languageCode: 'zh',
      targetLevel: 'C1',
      method: 'intensive-class',
      months: 1,
      daysPerWeek: 7,
    });
    expect(solved.verdict).toBe('punishing');
    expect(solved.minutesPerDay! / 60).toBeGreaterThan(IMPLAUSIBLE_HOURS_PER_DAY);
  });

  it('rejects a deadline that is not a deadline', () => {
    expect(() =>
      solveDailyMinutes({ ...BASE, targetLevel: 'B1', months: 0, daysPerWeek: 5 })
    ).toThrow(RangeError);
  });
});

describe('solveReachableLevel', () => {
  it('reaches a higher level with more months, all else equal', () => {
    const short = solveReachableLevel({
      ...BASE, hopedFor: 'C1', minutesPerDay: 60, daysPerWeek: 5, months: 3,
    });
    const long = solveReachableLevel({
      ...BASE, hopedFor: 'C1', minutesPerDay: 60, daysPerWeek: 5, months: 36,
    });
    expect(long.budgetHours).toBeGreaterThan(short.budgetHours);
    expect(long.reached).not.toBeNull();
  });

  it('answers the actual question people type', () => {
    // "Can I learn Spanish in 3 months" at an hour a day, five days a week.
    const r = solveReachableLevel({
      ...BASE, hopedFor: 'B2', minutesPerDay: 60, daysPerWeek: 5, months: 3,
    });
    expect(r.meetsHope).toBe(false);
    expect(r.reached).not.toBe('B2');
    // 65 hours does not complete A1 either — Cambridge's bands put that near
    // 90. The tool must still say something useful, so a null level comes
    // with the fraction of A1 the window actually buys.
    expect(r.reached).toBeNull();
    expect(r.progressToFirstLevel).toBeGreaterThan(0.5);
    expect(r.progressToFirstLevel).toBeLessThan(1);
  });

  it('reports progress only when no level was reached', () => {
    const got = solveReachableLevel({
      ...BASE, hopedFor: 'B2', minutesPerDay: 120, daysPerWeek: 7, months: 24,
    });
    expect(got.reached).not.toBeNull();
    expect(got.progressToFirstLevel).toBeNull();
  });

  it('never reports a level the method cannot deliver', () => {
    // Even with a decade of app-only study, the ceiling holds.
    const r = solveReachableLevel({
      ...BASE,
      method: 'app-only',
      hopedFor: 'C1',
      minutesPerDay: 240,
      daysPerWeek: 7,
      months: 120,
    });
    expect(r.meetsHope).toBe(false);
    expect(r.monthsNeeded).toBeNull();
    expect(r.reached).not.toBe('C1');
    expect(r.reached).not.toBe('C2');
  });

  it('distinguishes running out of time from hitting a ceiling', () => {
    const outOfTime = solveReachableLevel({
      ...BASE, hopedFor: 'C1', minutesPerDay: 30, daysPerWeek: 3, months: 2,
    });
    // Time-limited: a number of months exists, it is just large.
    expect(outOfTime.monthsNeeded).not.toBeNull();

    const ceilinged = solveReachableLevel({
      ...BASE, method: 'app-only', hopedFor: 'C1',
      minutesPerDay: 30, daysPerWeek: 3, months: 2,
    });
    // Ceiling-limited: no number of months exists at all.
    expect(ceilinged.monthsNeeded).toBeNull();
  });
});

describe('solveKnownLanguageBoost', () => {
  const forTarget = (target: string, known: string[]) =>
    solveKnownLanguageBoost({
      languageCode: target,
      knownLanguageCodes: known,
      targetLevel: 'B2',
      method: 'tutor',
      minutesPerDay: 60,
      daysPerWeek: 5,
    });

  it('saves real hours for a close relative', () => {
    const r = forTarget('pt', ['es']);
    expect(r.factor).toBeLessThan(1);
    expect(r.hoursSaved).toBeGreaterThan(0);
    expect(r.withKnown).toBeLessThan(r.fromScratch);
    expect(r.reasons.length).toBeGreaterThan(0);
  });

  it('saves nothing for an unrelated language, and says so', () => {
    const r = forTarget('ja', ['es']);
    expect(r.factor).toBe(1);
    expect(r.hoursSaved).toBe(0);
    // No invented encouragement — nothing applied, so nothing is explained.
    expect(r.reasons).toEqual([]);
  });

  it('credits a typological relationship between unrelated languages', () => {
    // Korean and Japanese are unrelated by descent and structurally similar,
    // which the model treats as a real head start. Losing this silently would
    // make the tool wrong for one of its most-asked pairs.
    const r = forTarget('ko', ['ja']);
    expect(r.hoursSaved).toBeGreaterThan(0);
    expect(r.reasons.join(' ')).toMatch(/unrelated/i);
  });

  it('never reports a negative saving', () => {
    for (const [target, known] of [['es', ['ja']], ['ar', ['de']], ['zh', ['fr']]] as const) {
      expect(forTarget(target, [...known]).hoursSaved).toBeGreaterThanOrEqual(0);
    }
  });
});
