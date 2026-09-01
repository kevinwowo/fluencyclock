import { createFileRoute } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import {
  JsonLd,
  faqSchema,
  softwareApplicationSchema,
} from '@/components/seo/json-ld';
import { SupportLink } from '@/components/support-link';
import { ToolExplainer } from '@/components/tool-shell';
import { getTool } from '@/data/tools';
import { envConfigs } from '@/config';
import { absoluteUrl, canonicalUrl, localePath, ogImageUrl } from '@/lib/urls';
import { Link } from '@/core/i18n/navigation';
import { CEFR_LEVELS, DEFAULTS, listLanguages, listMethods } from '@/lib/fsi';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * The calculator.
 *
 * Two constraints shape this page and neither is negotiable:
 *
 *   1. ZERO affiliate links. This is the page that gets posted to Reddit, and
 *      a single tracked link is the difference between a useful tool and a
 *      banned account. Recommendations live on /results, outbound links live
 *      on /courses/*. See CLAUDE.md.
 *
 *   2. No JavaScript. It is a plain GET form posting to /results, so the
 *      answer is server-rendered at a shareable URL, works with JS disabled,
 *      and costs nothing in Core Web Vitals. A React island would have been
 *      more code for a worse page.
 */

/** Offered as checkboxes — the languages a reader is most likely to already have. */
const COMMON_KNOWN = ['es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko', 'ar'];

const LEVEL_BLURBS: Record<string, string> = {
  A1: 'A1 — a handful of set phrases',
  A2: 'A2 — simple everyday exchanges',
  B1: 'B1 — hold a conversation, handle travel',
  B2: 'B2 — work, study, argue a point',
  C1: 'C1 — precise, flexible use in demanding contexts',
  C2: 'C2 — near-native command',
};

/** The calculator's own questions, from the tool registry. */
const CALCULATOR_FAQS = getTool('calculator')?.faqs ?? [];

function CalculatorPage() {
  const { action, url } = Route.useLoaderData();
  const languages = listLanguages();
  const methods = listMethods();
  const knownOptions = COMMON_KNOWN.map((code) =>
    languages.find((l) => l.code === code)
  ).filter((l): l is NonNullable<typeof l> => Boolean(l));

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {CALCULATOR_FAQS.length > 0 && <JsonLd data={faqSchema(CALCULATOR_FAQS)} />}
      <JsonLd
        data={softwareApplicationSchema({
          name: `${envConfigs.app_name} language learning time calculator`,
          description:
            'Estimates study hours and calendar time to a CEFR level from current NFATC programme baselines and disclosed planning assumptions.',
          url,
        })}
      />
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-[68ch]">
          <h1 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            How long will it actually take?
          </h1>
          <p className="mt-4 text-muted-foreground">
            Built on current NFATC programme timelines — including Category I
            hours derived transparently from its weeks and typical class week —
            then adjusted for the level you want, the languages you already
            speak, and how you plan to study. It will sometimes tell you your
            plan cannot get you there. That is the useful part.
          </p>

          <form
            method="get"
            action={action}
            className="mt-10 space-y-8 border-t border-border pt-8"
          >
            <Field label="Language you want to learn" htmlFor="lang">
              <select
                id="lang"
                name="lang"
                defaultValue={DEFAULTS.languageCode}
                className={selectClass}
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="Languages you already speak"
              hint="Beyond English. A related language can cut the total by a third."
            >
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
                {knownOptions.map((l) => (
                  <label
                    key={l.code}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      name="known"
                      value={l.code}
                      className="size-4 rounded border-border"
                    />
                    {l.name}
                  </label>
                ))}
              </div>
            </Field>

            <Field label="Level you are aiming for" htmlFor="to">
              <select
                id="to"
                name="to"
                defaultValue={DEFAULTS.targetLevel}
                className={selectClass}
              >
                {CEFR_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {LEVEL_BLURBS[level]}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="How you will study" htmlFor="via">
              <select
                id="via"
                name="via"
                defaultValue={DEFAULTS.method}
                className={selectClass}
              >
                {methods.map((m) => (
                  <option key={m.method} value={m.method}>
                    {m.label}
                  </option>
                ))}
              </select>
            </Field>

            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Minutes a day" htmlFor="min">
                <input
                  id="min"
                  name="min"
                  type="number"
                  min={5}
                  max={600}
                  step={5}
                  defaultValue={DEFAULTS.minutesPerDay}
                  className={inputClass}
                />
              </Field>
              <Field label="Days a week" htmlFor="days">
                <input
                  id="days"
                  name="days"
                  type="number"
                  min={1}
                  max={7}
                  defaultValue={DEFAULTS.daysPerWeek}
                  className={inputClass}
                />
              </Field>
            </div>

            <Field
              label="Monthly budget (USD)"
              htmlFor="budget"
              hint="Leave blank if you have not decided. Zero is a valid answer and we will respect it."
            >
              <input
                id="budget"
                name="budget"
                type="number"
                min={0}
                max={10000}
                step={5}
                placeholder="e.g. 30"
                className={inputClass}
              />
            </Field>

            <button
              type="submit"
              className="h-12 w-full rounded-full bg-foreground px-8 font-medium text-background transition-opacity hover:opacity-90"
            >
              Work it out
            </button>
          </form>

          {/* The short "where the numbers come from" block that used to sit
              here said the same two things ToolExplainer now says at length —
              the same baseline figures and the same "everything on top is our
              estimate". Two versions of one paragraph on one page is worse
              than either alone. */}
          <ToolExplainer
            slug="calculator"
            footer={
              <p className="mt-4 text-sm">
                <Link
                  href="/how-we-test"
                  className="underline underline-offset-4"
                >
                  The full methodology
                </Link>
                , coefficient by coefficient, including which are published and
                which are ours.
              </p>
            }
          />

          <SupportLink variant="block" />
        </div>
      </main>
      <Footer />
    </div>
  );
}

const selectClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm';
const inputClass = selectClass;

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-foreground"
      >
        {label}
      </label>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      <div className="mt-2">{children}</div>
    </div>
  );
}

export const Route = createFileRoute('/calculator')({
  loader: () => {
    const locale = getLocale();
    // A native form GET bypasses the router, so the locale prefix has to be
    // baked into the action or Chinese visitors would land on the English page.
    const action = localePath('/results', locale);
    const url = canonicalUrl('/calculator', locale);
    return { locale, action, url };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? 'en';
    const url = canonicalUrl('/calculator', locale);
    const title = `Language learning time calculator | ${envConfigs.app_name}`;
    const description =
      "Work out how many hours a language takes from FSI data, adjusted for your target level, the languages you already speak, and how you study.";
    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: url },
        { property: 'og:image', content: ogImageUrl() },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      links: [{ rel: 'canonical', href: url }],
    };
  },
  component: CalculatorPage,
});
