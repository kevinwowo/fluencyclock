import { createFileRoute } from '@tanstack/react-router';

import {
  Answer,
  KnownLanguages,
  LanguageSelect,
  LevelSelect,
  MethodSelect,
  SubmitRow,
  ToolLayout,
  toolHead,
} from '@/components/tool-shell';
import { Link } from '@/core/i18n/navigation';
import { describePrice, listMerchants } from '@/data/merchants';
import type { Merchant } from '@/data/merchants';
import { estimate, listMethods, parseEstimateParams } from '@/lib/fsi';
import type { Estimate, StudyMethod } from '@/lib/fsi';
import { absoluteUrl, localePath, canonicalUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * What a target costs in money rather than in hours.
 *
 * The only tool here whose answer can legitimately be zero, and the only one
 * where the honest recommendation is often "spend nothing yet". That is why it
 * exists: a site funded by course referrals that never produces a zero is not
 * running a calculation.
 *
 * NO AFFILIATE LINKS. This is a tool page, and the boundary in CLAUDE.md is
 * absolute — merchant names and prices appear as data, and the outbound links
 * live on /courses/*. A cost calculator that routed straight to a checkout
 * would be an ad with arithmetic on it.
 */

const PATH = '/tools/cost-to-learn';

/** Typical monthly outlay for each method, derived from the merchant table. */
function monthlyForMethod(method: StudyMethod, merchants: Merchant[]): {
  low: number;
  high: number;
  examples: Merchant[];
} {
  const relevant = merchants.filter((m) => m.methods.includes(method));
  const monthly = relevant.map((m) =>
    m.pricing.model === 'free'
      ? 0
      : m.pricing.model === 'one-off'
        ? m.pricing.approxUsd / 12
        : m.pricing.approxMonthlyUsd
  );
  return {
    low: monthly.length ? Math.min(...monthly) : 0,
    high: monthly.length ? Math.max(...monthly) : 0,
    examples: relevant,
  };
}

function CostPage() {
  const { action, url, input, result, merchants } = Route.useLoaderData();

  return (
    <ToolLayout
      title="What will this actually cost?"
      url={url}
      slug="cost-to-learn"
      schemaName="Language learning cost calculator"
      schemaDescription="Estimates total spend to a CEFR level by study method, from published merchant pricing and FSI class-hour data."
      intro={
        <p>
          Money, not time. The answer can be zero, and for a beginner it usually
          should be — which is an odd thing for a site funded by course
          referrals to say, and is the reason this tool is here.
        </p>
      }
    >
      <form method="get" action={action} className="mt-10 space-y-8 border-t border-border pt-8">
        <LanguageSelect id="lang" label="Language" defaultValue={input.languageCode} />
        <KnownLanguages selected={input.knownLanguageCodes} />
        <LevelSelect label="Level you are aiming for" defaultValue={input.targetLevel} />
        <MethodSelect defaultValue={input.method} />
        <SubmitRow label="Work out the cost" />
      </form>

      {result && <CostAnswer result={result} merchants={merchants} />}

      <section className="mt-14 border-t border-border pt-8 text-sm text-muted-foreground">
        <h2 className="font-medium text-foreground">What this does not include</h2>
        <p className="mt-3">
          Exam fees, books you buy anyway, travel, and the thing that dominates
          every real budget: the months you were not studying. The figures below
          assume you keep going at the pace you entered, which is the least
          reliable assumption in the whole calculation.
        </p>
        <p className="mt-3">
          Prices come from the merchant table, each recorded with the date it
          was checked, and they change constantly. Confirm on the merchant's own
          site before paying anything —{' '}
          <Link href="/courses" className="underline underline-offset-4">
            the course list
          </Link>{' '}
          carries the dates.
        </p>
      </section>
    </ToolLayout>
  );
}

function CostAnswer({
  result,
  merchants,
}: {
  result: { estimate: Estimate; method: StudyMethod };
  merchants: Merchant[];
}) {
  const { estimate: e, method } = result;
  const label = listMethods().find((m) => m.method === method)?.label ?? method;

  if (!e.reachable) {
    return (
      <Answer
        headline="No amount of money buys this level by this method."
        tone="warning"
      >
        <p>
          {label} tops out around <strong>{e.ceiling}</strong>. Spending more on
          it does not move the ceiling, so there is no total to give you — the
          honest answer is that the budget question is the wrong one here, and
          the method question is the right one.
        </p>
        <p className="text-sm">
          <Link href="/blog/app-only-ceiling" className="underline underline-offset-4">
            Why the ceiling exists
          </Link>
          .
        </p>
      </Answer>
    );
  }

  const { low, high, examples } = monthlyForMethod(method, merchants);
  const months = Math.max(1, Math.round(e.months));
  const free = examples.filter((m) => m.pricing.model === 'free');

  return (
    <Answer
      headline={
        low === 0 && high === 0
          ? `Free — ${e.totalHours.toLocaleString()} hours and no money at all.`
          : low === 0
            ? `Between $0 and about $${Math.round(high * months).toLocaleString()}.`
            : `About $${Math.round(low * months).toLocaleString()} to $${Math.round(high * months).toLocaleString()}.`
      }
    >
      <p>
        {e.language.name} to {e.targetLevel} is{' '}
        <strong>{e.totalHours.toLocaleString()} hours</strong> by {label},
        which at your pace is about {months} months. The range above is that
        many months at the prices we have recorded for products matching this
        method.
      </p>

      {free.length > 0 && (
        <p>
          <strong>The bottom of the range is genuinely zero.</strong>{' '}
          {free.map((m) => m.name).join(' and ')}{' '}
          {free.length === 1 ? 'costs' : 'cost'} nothing, earn{' '}
          {free.length === 1 ? 'us' : 'us'} nothing, and{' '}
          {free.length === 1 ? 'is' : 'are'} in our recommendations because
          they are the right answer for some people.
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="py-2 pr-4 font-medium">Option</th>
              <th className="py-2 pr-4 font-medium">Price as charged</th>
              <th className="py-2 font-medium">Over {months} months</th>
            </tr>
          </thead>
          <tbody>
            {examples.map((m) => {
              const monthly =
                m.pricing.model === 'free'
                  ? 0
                  : m.pricing.model === 'one-off'
                    ? m.pricing.approxUsd / 12
                    : m.pricing.approxMonthlyUsd;
              const total =
                m.pricing.model === 'one-off'
                  ? m.pricing.approxUsd
                  : Math.round(monthly * months);
              return (
                <tr key={m.slug} className="border-b border-border last:border-0">
                  <td className="py-3 pr-4">{m.name}</td>
                  <td className="py-3 pr-4">{describePrice(m.pricing)}</td>
                  <td className="py-3 tabular-nums">
                    {total === 0 ? '$0' : `$${total.toLocaleString()}`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p>
        A one-off purchase shows its real price in the middle column and its
        actual total in the right one — it does not keep charging. That
        distinction is why{' '}
        <Link href="/blog/buy-once-or-subscribe" className="underline underline-offset-4">
          a $260 course beats a $14 subscription
        </Link>{' '}
        on any project longer than about nineteen months, which most of these
        are.
      </p>
    </Answer>
  );
}

export const Route = createFileRoute('/tools/cost-to-learn')({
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
    const asked = params.has('lang') || params.has('via');

    return {
      locale,
      action: localePath(PATH, locale),
      url: canonicalUrl(PATH, locale),
      input,
      merchants: listMerchants(),
      result: asked
        ? { estimate: estimate(input), method: input.method }
        : null,
    };
  },
  head: ({ loaderData }) =>
    toolHead({
      path: PATH,
      locale: loaderData?.locale ?? 'en',
      title: 'How much does it cost to learn a language?',
      description:
        'Total spend to a target level by study method, from recorded merchant prices and FSI hours — including the routes that cost nothing.',
    }),
  component: CostPage,
});
