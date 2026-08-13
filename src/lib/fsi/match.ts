/**
 * Merchant matching rules.
 *
 * THESE RULES ARE FIXED AND MUST NOT BE TUNED BY COMMISSION. Nothing in this
 * file may read `merchant.commission` except the free-option guarantee, which
 * checks for the *absence* of a commission. Changing the ranking requires a
 * recorded reason in docs/DECISIONS.md, and "this merchant pays more" is not
 * one. `match.test.ts` enforces the first half of that mechanically by
 * rewriting every commission and asserting the output is byte-identical.
 *
 * The ordering below is deliberate and should be read top to bottom — it is
 * the actual product.
 */

import type { Merchant } from '@/data/merchants';
import {
  MERCHANTS,
  describePrice,
  isAffordable,
  monthlyEquivalentUsd,
} from '@/data/merchants';

import { cefrRank } from './proficiency';
import type { CefrLevel, Estimate, EstimateInput, StudyMethod } from './types';

export type Recommendation = {
  merchant: Merchant;
  /** Why this one, in plain language. Never empty. */
  reasons: string[];
  /** Verbatim from the merchant record. Never empty (enforced by tests). */
  notFor: string[];
  /** True for zero-commission options, which are always included. */
  free: boolean;
  /**
   * Set when we are recommending a different study method than the user
   * picked, because theirs cannot reach their target.
   */
  methodUpgrade?: StudyMethod;
};

export type MatchResult = {
  recommendations: Recommendation[];
  /**
   * Merchants deliberately withheld, with the reason. Surfaced in the UI —
   * "we considered and rejected these" is more trustworthy than silence, and
   * it is the honest answer to "why isn't X here".
   */
  excluded: { merchant: Merchant; reason: string }[];
  /**
   * Present when the user's chosen method cannot reach their target level.
   * The UI must lead with this rather than a time figure.
   */
  ceilingWarning?: {
    chosenMethod: StudyMethod;
    ceiling: CefrLevel;
    target: CefrLevel;
  };
};

/** Most recommendations past four are noise. */
const MAX_RECOMMENDATIONS = 4;

/** Method to fall back on when the user's choice cannot reach their target. */
const UPGRADE_METHOD: StudyMethod = 'tutor';

function supportsLevel(merchant: Merchant, target: CefrLevel): boolean {
  return cefrRank(merchant.supportsUpTo) >= cefrRank(target);
}

function withinBudget(merchant: Merchant, monthlyBudgetUsd?: number): boolean {
  if (monthlyBudgetUsd === undefined) return true;
  return isAffordable(merchant.pricing, monthlyBudgetUsd);
}

/**
 * Rank within the candidate set. Higher is better.
 *
 * Only three inputs, in priority order: does it deliver the method the user
 * needs, does it have headroom above their target, does it fit their budget.
 */
function score(
  merchant: Merchant,
  effectiveMethod: StudyMethod,
  target: CefrLevel
): number {
  let points = 0;

  if (merchant.methods.includes(effectiveMethod)) points += 100;

  // Headroom above the target, capped — a C2 product is not five times better
  // than a B2 one for someone aiming at B1.
  points += Math.min(2, cefrRank(merchant.supportsUpTo) - cefrRank(target)) * 10;

  // Cheaper wins ties, but only as a tiebreak. A one-off purchase is
  // compared at its amortised monthly equivalent so a $260 course does not
  // masquerade as free next to a $14 subscription.
  points += Math.max(0, 20 - monthlyEquivalentUsd(merchant.pricing) / 5);

  return points;
}

export function recommend(
  input: EstimateInput,
  estimate: Estimate,
  catalogue: Merchant[] = MERCHANTS
): MatchResult {
  const target = input.targetLevel;
  const excluded: MatchResult['excluded'] = [];

  // Rule 1 — an unreachable target overrides everything else.
  //
  // If someone is aiming at C1 with an app, the useful answer is not a
  // ranked list of apps. It is that no app will get them there. We switch
  // the method we match against, and the UI leads with the warning.
  const ceilingWarning = estimate.reachable
    ? undefined
    : {
        chosenMethod: input.method,
        ceiling: estimate.ceiling,
        target,
      };
  const effectiveMethod = ceilingWarning ? UPGRADE_METHOD : input.method;

  // Rule 2 — hard filters. A merchant that cannot reach the target level is
  // excluded outright, not ranked low.
  const eligible: Merchant[] = [];
  for (const merchant of catalogue) {
    if (!supportsLevel(merchant, target)) {
      excluded.push({
        merchant,
        reason: `Tops out around ${merchant.supportsUpTo}, below your ${target} target.`,
      });
      continue;
    }
    if (!withinBudget(merchant, input.monthlyBudgetUsd)) {
      excluded.push({
        merchant,
        reason:
          input.monthlyBudgetUsd === 0
            ? `Costs ${describePrice(merchant.pricing).toLowerCase()}, and you said your budget is nothing.`
            : `Costs ${describePrice(merchant.pricing).toLowerCase()}, over your budget.`,
      });
      continue;
    }
    eligible.push(merchant);
  }

  // Rule 3 — rank the survivors. Stable: ties break on slug, never on payout.
  const ranked = [...eligible].sort((a, b) => {
    const diff = score(b, effectiveMethod, target) - score(a, effectiveMethod, target);
    return diff !== 0 ? diff : a.slug.localeCompare(b.slug);
  });

  const picked = ranked.slice(0, MAX_RECOMMENDATIONS);

  // Rule 4 — at least one zero-commission option always reaches the user.
  //
  // Product integrity rule 2 in CLAUDE.md. A recommender that only ever names
  // paid products is an advert wearing a calculator's clothes, and both
  // readers and Google can tell.
  if (!picked.some((m) => m.commission.type === 'none')) {
    const free = ranked.find((m) => m.commission.type === 'none');
    if (free) {
      if (picked.length >= MAX_RECOMMENDATIONS) picked.pop();
      picked.push(free);
    }
  }

  return {
    recommendations: picked.map((merchant) => ({
      merchant,
      reasons: buildReasons(merchant, effectiveMethod, target, ceilingWarning),
      notFor: merchant.notFor,
      free: merchant.commission.type === 'none',
      methodUpgrade: ceilingWarning ? UPGRADE_METHOD : undefined,
    })),
    excluded,
    ceilingWarning,
  };
}

function buildReasons(
  merchant: Merchant,
  effectiveMethod: StudyMethod,
  target: CefrLevel,
  ceilingWarning: MatchResult['ceilingWarning']
): string[] {
  const reasons: string[] = [merchant.bestFor];

  if (merchant.methods.includes(effectiveMethod)) {
    reasons.push(
      ceilingWarning
        ? `Delivers the ${effectiveMethod.replace('-', ' ')} practice your target actually needs.`
        : `Matches how you said you want to study.`
    );
  }

  const headroom = cefrRank(merchant.supportsUpTo) - cefrRank(target);
  if (headroom > 0) {
    reasons.push(
      `Goes to ${merchant.supportsUpTo}, so it does not run out before you do.`
    );
  } else {
    reasons.push(`Covers your ${target} target, with nothing to spare above it.`);
  }

  if (merchant.commission.type === 'none') {
    reasons.push('Free, and we earn nothing if you use it.');
  }

  return reasons;
}
