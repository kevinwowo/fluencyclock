import { createFileRoute } from '@tanstack/react-router';

import {
  Answer,
  Field,
  KnownLanguages,
  LanguageSelect,
  LevelSelect,
  MethodSelect,
  SubmitRow,
  ToolLayout,
  inputClass,
  toolHead,
} from '@/components/tool-shell';
import { Link } from '@/core/i18n/navigation';
import {
  DEFAULTS,
  parseEstimateParams,
  solveReachableLevel,
} from '@/lib/fsi';
import type { ReachableLevelResult } from '@/lib/fsi';
import { absoluteUrl, localePath, canonicalUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * "Can I learn Spanish in three months?"
 *
 * The question is asked constantly and answered badly — either with
 * encouragement that ignores the arithmetic, or with a hedge about individual
 * variation. This gives a verdict and then names the level the window
 * actually buys, which is the part that makes a no useful.
 *
 * Distinct from /tools/hours-per-day despite sharing inputs: that one asks
 * what a deadline costs, this one asks what a fixed effort is worth. Same
 * model, opposite unknown.
 */

const PATH = '/tools/can-i-learn-in';

function verdict(r: ReachableLevelResult, months: number, hoped: string) {
  const lang = r.estimate.language.name;

  if (r.meetsHope) {
    return {
      tone: 'normal' as const,
      headline: `Yes — ${hoped} ${lang} in ${months} months is realistic.`,
      body: (
        <>
          <p>
            That pace gives you about{' '}
            <strong>{r.budgetHours.toLocaleString()} hours</strong>, and{' '}
            {hoped} needs around {r.neededHours.toLocaleString()}. You have
            room.
          </p>
          <p>
            The assumption doing the most work here is consistency. The total
            is fixed; a month off is a month added.
          </p>
        </>
      ),
    };
  }

  if (r.monthsNeeded === null) {
    return {
      tone: 'warning' as const,
      headline: `Not in this model — ${hoped} is above the method's assumed ceiling.`,
      body: (
        <>
          <p>
            The deadline is not the binding input. This planning model caps the
            method around <strong>{r.methodCeiling}</strong>, so it will not
            produce a {hoped} timeline. That cap is a disclosed judgement, not
            a universal limit established by NFATC.
          </p>
          <p>
            In {months} months at this pace you would reach{' '}
            {r.reached ? <strong>{r.reached}</strong> : 'no complete level'} —
            which is worth having, and is not {hoped}.
          </p>
        </>
      ),
    };
  }

  const realistic = Math.ceil(r.monthsNeeded);
  return {
    tone: 'warning' as const,
    headline: r.reached
      ? `No — but ${r.reached} ${lang} in ${months} months is real.`
      : `No — ${months} months at this pace does not complete a level.`,
    body: (
      <>
        <p>
          {hoped} {lang} needs about{' '}
          <strong>{r.neededHours.toLocaleString()} hours</strong>. This pace
          supplies {r.budgetHours.toLocaleString()} in {months} months — around{' '}
          {realistic} months would be the honest figure for {hoped}.
        </p>
        {r.reached ? (
          <p>
            What {months} months does buy is <strong>{r.reached}</strong>. On
            the way to a language that is not a consolation prize; it is the
            level most people actually use on a trip.
          </p>
        ) : (
          <p>
            You would get roughly{' '}
            <strong>
              {Math.round((r.progressToFirstLevel ?? 0) * 100)}% of the way to
              A1
            </strong>
            . A1 is a handful of set phrases, and it takes longer than the
            marketing around language apps implies — Cambridge puts the first
            two levels together near 200 hours.
          </p>
        )}
      </>
    ),
  };
}

function CanILearnInPage() {
  const { action, url, result, months, input, hoped } = Route.useLoaderData();
  const answer = result ? verdict(result, months, hoped) : null;

  return (
    <ToolLayout
      title="Can I learn it in the time I have?"
      url={url}
      slug="can-i-learn-in"
      schemaName="Language deadline feasibility checker"
      schemaDescription="Estimates the CEFR level a fixed window and pace reaches from current NFATC programme baselines and disclosed model assumptions."
      intro={
        <p>
          A yes or a no, and then the level your window actually buys. Most
          answers to this question are either encouragement or a shrug; this is
          the arithmetic.
        </p>
      }
    >
      <form method="get" action={action} className="mt-10 space-y-8 border-t border-border pt-8">
        <LanguageSelect id="lang" label="Language" defaultValue={input.languageCode} />
        <KnownLanguages selected={input.knownLanguageCodes} />
        <LevelSelect
          label="Level you are hoping for"
          hint="Be honest about what you mean by fluent — most people mean B2."
          defaultValue={hoped}
        />
        <MethodSelect defaultValue={input.method} />

        <div className="grid gap-6 sm:grid-cols-3">
          <Field label="Months" htmlFor="months">
            <input
              id="months" name="months" type="number" min={1} max={240}
              defaultValue={months} className={inputClass}
            />
          </Field>
          <Field label="Minutes a day" htmlFor="min">
            <input
              id="min" name="min" type="number" min={5} max={600}
              defaultValue={input.minutesPerDay} className={inputClass}
            />
          </Field>
          <Field label="Days a week" htmlFor="days">
            <input
              id="days" name="days" type="number" min={1} max={7}
              defaultValue={input.daysPerWeek} className={inputClass}
            />
          </Field>
        </div>

        <SubmitRow label="Check it" />
      </form>

      {answer && (
        <Answer headline={answer.headline} tone={answer.tone}>
          {answer.body}
          <p className="text-sm">
            <Link href="/how-we-test" className="underline underline-offset-4">
              How this is calculated
            </Link>
            , down to the source of every factor.
          </p>
        </Answer>
      )}

      {result && (
        <ul className="mt-8 space-y-2 text-sm text-muted-foreground">
          {result.estimate.caveats.map((c) => (
            <li key={c}>— {c}</li>
          ))}
        </ul>
      )}
    </ToolLayout>
  );
}

const MAX_MONTHS = 240;

export const Route = createFileRoute('/tools/can-i-learn-in')({
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => {
    const locale = getLocale();
    const params = new URLSearchParams(
      Object.entries(deps ?? {}).flatMap(([k, v]) =>
        Array.isArray(v)
          ? v.map((x) => [k, String(x)] as [string, string])
          : [[k, String(v)] as [string, string]]
      )
    );
    const input = parseEstimateParams(params);

    const rawMonths = Number(params.get('months'));
    const months =
      Number.isFinite(rawMonths) && rawMonths >= 1
        ? Math.min(Math.floor(rawMonths), MAX_MONTHS)
        : 3;

    // `parseEstimateParams` already clamped `to` to a real CEFR level.
    const hoped = input.targetLevel;

    const asked = params.has('months') || params.has('lang');
    const result = asked
      ? solveReachableLevel({
          languageCode: input.languageCode,
          knownLanguageCodes: input.knownLanguageCodes,
          method: input.method,
          minutesPerDay: input.minutesPerDay,
          daysPerWeek: input.daysPerWeek,
          months,
          hopedFor: hoped,
        })
      : null;

    return {
      locale,
      action: localePath(PATH, locale),
      url: canonicalUrl(PATH, locale),
      input: { ...input, daysPerWeek: input.daysPerWeek || DEFAULTS.daysPerWeek },
      hoped,
      months,
      result,
    };
  },
  head: ({ loaderData }) =>
    toolHead({
      path: PATH,
      locale: loaderData?.locale ?? 'en',
      title: 'Can I learn a language in 3 months?',
      description:
        'Set your window and pace and get a modelled CEFR outcome from current NFATC programme baselines, with the method assumptions shown.',
    }),
  component: CanILearnInPage,
});
