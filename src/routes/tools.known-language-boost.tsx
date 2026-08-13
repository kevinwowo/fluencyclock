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
import {
  RELATED_LANGUAGE_PROVENANCE,
  getLanguage,
  parseEstimateParams,
  solveKnownLanguageBoost,
} from '@/lib/fsi';
import type { BoostResult } from '@/lib/fsi';
import { absoluteUrl, localePath, canonicalUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * What already speaking a language is worth, in hours.
 *
 * The only tool here whose subject is a relationship between two languages
 * rather than one language on its own. It exists because "it helps" is the
 * universal answer to this question and is useless — the difference between
 * Spanish→Portuguese and Spanish→Japanese is the whole point, and one of them
 * is worth nothing at all.
 *
 * Reporting zero is a feature. A tool that always finds an encouraging number
 * is not measuring anything.
 */

const PATH = '/tools/known-language-boost';

function describe(r: BoostResult, targetName: string, level: string) {
  const pct = Math.round((1 - r.factor) * 100);

  if (r.hoursSaved === 0) {
    return {
      tone: 'warning' as const,
      headline: `No measurable head start.`,
      body: (
        <>
          <p>
            Nothing you already speak is close enough to {targetName} for the
            model to credit it. {targetName} to {level} comes out at{' '}
            <strong>{r.fromScratch.toLocaleString()} hours</strong> either way.
          </p>
          <p>
            This is the honest and slightly unwelcome answer. What transfers
            between unrelated languages is the skill of learning one — study
            habits, tolerance for ambiguity, knowing what a case is — and that
            is real but not measurable in hours.
          </p>
        </>
      ),
    };
  }

  return {
    tone: 'normal' as const,
    headline: `About ${r.hoursSaved.toLocaleString()} hours saved — ${pct}% off.`,
    body: (
      <>
        <p>
          {targetName} to {level} would take{' '}
          <strong>{r.fromScratch.toLocaleString()} hours</strong> from English
          alone. With what you already speak it comes out at{' '}
          <strong>{r.withKnown.toLocaleString()}</strong>.
        </p>
        <ul className="space-y-2">
          {r.reasons.map((reason) => (
            <li key={reason}>— {reason}</li>
          ))}
        </ul>
        {pct < 10 && (
          <p>
            Worth noticing how small this is. A single-digit discount is real
            and will not change what you should do — it is not a reason to pick
            one language over another.
          </p>
        )}
      </>
    ),
  };
}

function KnownLanguageBoostPage() {
  const { action, url, result, input, targetName } = Route.useLoaderData();
  const answer = result ? describe(result, targetName, input.targetLevel) : null;

  return (
    <ToolLayout
      title="What is a language you already speak worth?"
      url={url}
      slug="known-language-boost"
      schemaName="Related language head start calculator"
      schemaDescription="Converts the head start from a language you already speak into hours saved on a new one."
      intro={
        <p>
          Everyone says a related language helps. This says how much, in hours,
          and says zero when the answer is zero.
        </p>
      }
    >
      <form method="get" action={action} className="mt-10 space-y-8 border-t border-border pt-8">
        <LanguageSelect id="lang" label="Language you want to learn" defaultValue={input.languageCode} />
        <KnownLanguages selected={input.knownLanguageCodes} />
        <LevelSelect label="Level you are aiming for" defaultValue={input.targetLevel} />
        <MethodSelect defaultValue={input.method} />
        <SubmitRow label="Work out the head start" />
      </form>

      {answer && (
        <Answer headline={answer.headline} tone={answer.tone}>
          {answer.body}
        </Answer>
      )}

      <section className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
        <h2 className="font-medium text-foreground">Where these discounts come from</h2>
        <p className="mt-3">{RELATED_LANGUAGE_PROVENANCE.basis}</p>
        <p className="mt-3">
          The full model, and every factor it applies:{' '}
          <Link href="/how-we-test" className="underline underline-offset-4">
            how this is calculated
          </Link>
          .
        </p>
      </section>
    </ToolLayout>
  );
}

export const Route = createFileRoute('/tools/known-language-boost')({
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

    // Only compute once the visitor has named what they speak. Without that
    // the answer would always be "no head start", which reads as a result.
    const asked = params.has('known') || params.has('lang');
    const result = asked ? solveKnownLanguageBoost(input) : null;

    return {
      locale,
      action: localePath(PATH, locale),
      url: canonicalUrl(PATH, locale),
      input,
      result,
      targetName: getLanguage(input.languageCode)?.name ?? input.languageCode,
    };
  },
  head: ({ loaderData }) =>
    toolHead({
      path: PATH,
      locale: loaderData?.locale ?? 'en',
      title: 'How much does a language you already speak help?',
      description:
        'Turns "a related language helps" into hours saved on a specific pair — and reports zero when there is no measurable head start.',
    }),
  component: KnownLanguageBoostPage,
});
