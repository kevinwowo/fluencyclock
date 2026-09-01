import { createFileRoute } from '@tanstack/react-router';

import {
  Answer,
  Field,
  KnownLanguages,
  LevelSelect,
  MethodSelect,
  SubmitRow,
  ToolLayout,
  inputClass,
  toolHead,
} from '@/components/tool-shell';
import { Link } from '@/core/i18n/navigation';
import {
  listLanguages,
  parseEstimateParams,
  solveReachableLevel,
} from '@/lib/fsi';
import { absoluteUrl, localePath, canonicalUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * The language is the output, not the input.
 *
 * Every other tool starts by asking which language you want. This one starts
 * from the constraints — months available, minutes a day, method, what you
 * already speak — and reports which languages actually reach the target
 * inside them.
 *
 * The useful half of the answer is the list of languages that do *not*, which
 * is why they are shown rather than filtered away. "Not in this window" is a
 * decision people are entitled to make with the numbers in front of them.
 */

const PATH = '/tools/which-language';
const MAX_MONTHS = 240;

function WhichLanguagePage() {
  const { action, url, input, months, hoped, reachable, outOfReach } =
    Route.useLoaderData();
  const asked = reachable !== null;
  // `monthsNeeded` is null exactly when the method cannot reach the level at
  // any pace. If that holds for everything, time is not the binding constraint.
  const ceilingBound =
    asked && outOfReach.length > 0 && outOfReach.every((r) => r.monthsNeeded === null);

  return (
    <ToolLayout
      title="Which language could I actually reach?"
      url={url}
      slug="which-language"
      schemaName="Language choice calculator"
      schemaDescription="Works backwards from time available and study method to the languages that reach a target CEFR level within the window."
      intro={
        <p>
          Start from what you have rather than from what you want. This lists
          the languages that reach your target inside your window — and the ones
          that do not, because that is the more useful half.
        </p>
      }
    >
      <form method="get" action={action} className="mt-10 space-y-8 border-t border-border pt-8">
        <LevelSelect
          label="Level you want to reach"
          hint="Most people mean B2 when they say fluent."
          defaultValue={hoped}
        />
        <div className="grid gap-6 sm:grid-cols-3">
          <Field label="Months you have" htmlFor="months">
            <input
              id="months" name="months" type="number" min={1} max={MAX_MONTHS}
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
        <MethodSelect defaultValue={input.method} />
        <KnownLanguages selected={input.knownLanguageCodes} />
        <SubmitRow label="Show me what fits" />
      </form>

      {asked && reachable.length === 0 && (
        <Answer
          headline={
            ceilingBound
              ? `This model caps the method below ${hoped}, regardless of language.`
              : `No language reaches ${hoped} in ${months} months at this pace.`
          }
          tone="warning"
        >
          {/* Running out of months and hitting a method's ceiling are
              different failures and call for opposite responses, so the tool
              must not explain one as the other. */}
          {ceilingBound ? (
            <p>
              This planning model gives the selected method a ceiling below{' '}
              {hoped} for every language here, so extending the window does not
              change its result. The ceiling is a disclosed judgement, not a
              universal limit proven by the source timeline.
            </p>
          ) : (
            <p>
              That is a real answer rather than a failure of the tool. The
              window supplies a fixed number of hours and the cheapest language
              on this site still costs more than that at {hoped}.
            </p>
          )}
          <p>
            Three things move it, in order of how much they move it:{' '}
            <strong>lower the target</strong> — B1 is roughly half of B2 —{' '}
            <strong>change the method</strong>, which is worth up to a factor of
            three, or <strong>extend the window</strong>.
          </p>
          <p className="text-sm">
            <Link href="/tools/hours-per-day" className="underline underline-offset-4">
              Work out what your deadline needs per day
            </Link>
            .
          </p>
        </Answer>
      )}

      {asked && reachable.length > 0 && (
        <Answer
          headline={`${reachable.length} ${reachable.length === 1 ? 'language reaches' : 'languages reach'} ${hoped} in ${months} months.`}
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 pr-4 font-medium">Language</th>
                  <th className="py-2 pr-4 font-medium">Hours needed</th>
                  <th className="py-2 font-medium">Months at your pace</th>
                </tr>
              </thead>
              <tbody>
                {reachable.map((r) => (
                  <tr key={r.code} className="border-b border-border last:border-0">
                    <td className="py-3 pr-4">{r.name}</td>
                    <td className="py-3 pr-4 tabular-nums">
                      {r.hours.toLocaleString()}
                    </td>
                    <td className="py-3 tabular-nums">{r.monthsNeeded}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Your window supplies about{' '}
            <strong>{reachable[0].budgetHours.toLocaleString()} hours</strong>.
            Everything above fits inside it; everything below does not.
          </p>
        </Answer>
      )}

      {asked && outOfReach.length > 0 && (
        <section className="mt-10">
          <h2 className="font-serif text-xl font-normal">
            Not in this window
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Shown rather than hidden. Knowing that the current baseline for
            Mandarin is about 3.2 times the Spanish baseline is one of the
            most useful facts in this dataset,
            and filtering it out would remove it.
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {outOfReach.map((r) => (
              <li key={r.code}>
                {r.name}{' '}
                <span className="tabular-nums">
                  ({r.monthsNeeded ? `${r.monthsNeeded} mo` : 'ceiling'})
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!asked && (
        <p className="mt-10 text-sm text-muted-foreground">
          A note before you run it: the hours are the largest factor in this
          decision and they are not the only one. Dutch is in the cheapest band
          and{' '}
          <Link
            href="/blog/dutch-easiest-and-hardest"
            className="underline underline-offset-4"
          >
            almost impossible to practise
          </Link>
          . Italian and Portuguese have the same 552-hour derived baseline,
          yet access to people, media and a reason to use one can reverse the
          practical choice. This tool does not measure those factors.
        </p>
      )}
    </ToolLayout>
  );
}

export const Route = createFileRoute('/tools/which-language')({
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
        : 12;
    const hoped = input.targetLevel;
    const asked = params.has('months') || params.has('to');

    if (!asked) {
      return {
        locale,
        action: localePath(PATH, locale),
        url: canonicalUrl(PATH, locale),
        input,
        months,
        hoped,
        reachable: null,
        outOfReach: [],
      };
    }

    const scored = listLanguages().map((l) => {
      const r = solveReachableLevel({
        languageCode: l.code,
        knownLanguageCodes: input.knownLanguageCodes,
        method: input.method,
        minutesPerDay: input.minutesPerDay,
        daysPerWeek: input.daysPerWeek,
        months,
        hopedFor: hoped,
      });
      return {
        code: l.code,
        name: l.name,
        hours: r.neededHours,
        budgetHours: r.budgetHours,
        monthsNeeded: r.monthsNeeded ? Math.ceil(r.monthsNeeded) : null,
        fits: r.meetsHope,
      };
    });

    return {
      locale,
      action: localePath(PATH, locale),
      url: canonicalUrl(PATH, locale),
      input,
      months,
      hoped,
      reachable: scored.filter((s) => s.fits).sort((a, b) => a.hours - b.hours),
      outOfReach: scored
        .filter((s) => !s.fits)
        .sort((a, b) => a.hours - b.hours),
    };
  },
  head: ({ loaderData }) =>
    toolHead({
      path: PATH,
      locale: loaderData?.locale ?? 'en',
      title: 'Which language should I learn?',
      description:
        'Work backwards from the time you actually have to the languages that reach your target level inside it — and see plainly which ones do not.',
    }),
  component: WhichLanguagePage,
});
