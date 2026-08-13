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
  formatDailyTime,
  inputClass,
  toolHead,
} from '@/components/tool-shell';
import { Link } from '@/core/i18n/navigation';
import {
  DEFAULTS,
  IMPLAUSIBLE_HOURS_PER_DAY,
  buildEstimateParams,
  getLanguage,
  parseEstimateParams,
  solveDailyMinutes,
} from '@/lib/fsi';
import type { DailyMinutesResult } from '@/lib/fsi';
import { absoluteUrl, localePath, canonicalUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * Solves for pace given a deadline — the calculator run backwards.
 *
 * The reason this is a separate tool rather than a mode of /calculator: the
 * useful answer here is often "no daily figure exists", which /calculator has
 * no way to express. Someone who has already fixed the date is asking to be
 * told whether the date survives contact with the numbers.
 */

const PATH = '/tools/hours-per-day';

function describe(result: DailyMinutesResult, months: number, daysPerWeek: number) {
  const { estimate: e, minutesPerDay, verdict } = result;

  if (verdict === 'unreachable') {
    return {
      tone: 'warning' as const,
      headline: `No amount of daily study gets you to ${e.targetLevel} this way.`,
      body: (
        <>
          <p>
            The limit is the method, not the calendar. On its own, this way of
            studying tops out around <strong>{e.ceiling}</strong>, and adding
            hours does not move the ceiling — so there is no honest number to
            put here.
          </p>
          <p>
            Two real options: aim at {e.ceiling} within the same deadline, or
            change how you study. The gap above B1 is made of correction and
            unpredictable questions, which is why the methods that clear it all
            involve another person.
          </p>
        </>
      ),
    };
  }

  const daily = formatDailyTime(minutesPerDay!);
  if (verdict === 'punishing') {
    return {
      tone: 'warning' as const,
      headline: `${daily} a day — this is a full-time job.`,
      body: (
        <>
          <p>
            Reaching {e.targetLevel} in {months} months would take{' '}
            <strong>{result.hoursPerWeek} hours a week</strong>, which across{' '}
            {daysPerWeek} days is {daily} a day. FSI's own full-time programme
            runs about {IMPLAUSIBLE_HOURS_PER_DAY} hours of class plus
            homework, so past this the figure describes a career change rather
            than a study plan.
          </p>
          <p>
            The deadline is the thing to change. The total —{' '}
            {e.totalHours.toLocaleString()} hours — does not move, and neither
            does the arithmetic if you skip a week.
          </p>
        </>
      ),
    };
  }

  return {
    tone: 'normal' as const,
    headline: `${daily} a day, ${daysPerWeek} days a week.`,
    body: (
      <>
        <p>
          That is {result.hoursPerWeek} hours a week for {months} months, which
          covers the <strong>{e.totalHours.toLocaleString()} hours</strong>{' '}
          {e.language.name} to {e.targetLevel} takes at this method.
        </p>
        <p>
          Missing a day costs more than it looks: the total is fixed, so every
          skipped session moves onto the ones left.
        </p>
      </>
    ),
  };
}

function HoursPerDayPage() {
  const { action, url, result, months, daysPerWeek, input } =
    Route.useLoaderData();

  const answer = result ? describe(result, months, daysPerWeek) : null;

  return (
    <ToolLayout
      title="How much do I need to study a day?"
      url={url}
      slug="hours-per-day"
      schemaName="Daily study time calculator"
      schemaDescription="Works out the daily study time a language deadline requires, from FSI class-hour data."
      intro={
        <p>
          You have a date in mind. This works out what it costs per day — and
          says so when the method you picked cannot get there at any pace.
        </p>
      }
    >
      <form method="get" action={action} className="mt-10 space-y-8 border-t border-border pt-8">
        <LanguageSelect id="lang" label="Language" defaultValue={input.languageCode} />
        <KnownLanguages selected={input.knownLanguageCodes} />
        <LevelSelect label="Level you need" defaultValue={input.targetLevel} />
        <MethodSelect defaultValue={input.method} />

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Months you have" htmlFor="months">
            <input
              id="months"
              name="months"
              type="number"
              min={1}
              max={240}
              defaultValue={months}
              className={inputClass}
            />
          </Field>
          <Field label="Days a week you will study" htmlFor="days">
            <input
              id="days"
              name="days"
              type="number"
              min={1}
              max={7}
              defaultValue={daysPerWeek}
              className={inputClass}
            />
          </Field>
        </div>

        <SubmitRow label="Work out the daily time" />
      </form>

      {answer && (
        <Answer headline={answer.headline} tone={answer.tone}>
          {answer.body}
          <p className="text-sm">
            Where these hours come from, and every adjustment applied:{' '}
            <Link href="/how-we-test" className="underline underline-offset-4">
              how this is calculated
            </Link>
            .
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

export const Route = createFileRoute('/tools/hours-per-day')({
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => {
    const locale = getLocale();
    const entries = Object.entries(deps ?? {}).flatMap(([k, v]) =>
      Array.isArray(v)
        ? v.map((x) => [k, String(x)] as [string, string])
        : [[k, String(v)] as [string, string]]
    );
    const params = new URLSearchParams(entries);
    const input = parseEstimateParams(params);

    // Total parsing, same contract as parseEstimateParams: a hostile or
    // missing value produces a default rather than a 500.
    const rawMonths = Number(params.get('months'));
    const months =
      Number.isFinite(rawMonths) && rawMonths >= 1
        ? Math.min(Math.floor(rawMonths), MAX_MONTHS)
        : 12;
    const rawDays = Number(params.get('days'));
    const daysPerWeek =
      Number.isFinite(rawDays) && rawDays >= 1 && rawDays <= 7
        ? Math.floor(rawDays)
        : DEFAULTS.daysPerWeek;

    // Only compute when the visitor actually asked. A bare visit shows the
    // form, which is what should be indexed.
    const asked = params.has('months') || params.has('lang');
    const result = asked
      ? solveDailyMinutes({
          languageCode: input.languageCode,
          knownLanguageCodes: input.knownLanguageCodes,
          targetLevel: input.targetLevel,
          method: input.method,
          months,
          daysPerWeek,
        })
      : null;

    return {
      locale,
      action: localePath(PATH, locale),
      url: canonicalUrl(PATH, locale),
      input,
      months,
      daysPerWeek,
      result,
      // Kept for the prefilled links scenario pages will use.
      params: buildEstimateParams(input).toString(),
      languageName: getLanguage(input.languageCode)?.name ?? '',
    };
  },
  head: ({ loaderData }) =>
    toolHead({
      path: PATH,
      locale: loaderData?.locale ?? 'en',
      title: 'How many hours a day to learn a language',
      description:
        'Set a deadline and get the daily study time it needs, from FSI class-hour data — or a plain answer that the method you chose cannot get there at any pace.',
    }),
  component: HoursPerDayPage,
});
