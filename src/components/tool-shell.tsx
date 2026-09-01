import type { ReactNode } from 'react';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import {
  JsonLd,
  faqSchema,
  softwareApplicationSchema,
} from '@/components/seo/json-ld';
import { Sources } from '@/components/sources';
import { SupportLink } from '@/components/support-link';
import { BASELINE_SOURCE_IDS, MODEL_SOURCE_IDS } from '@/data/sources';
import { getTool } from '@/data/tools';
import { envConfigs } from '@/config';
import { Link } from '@/core/i18n/navigation';
import { CEFR_LEVELS, listLanguages, listMethods } from '@/lib/fsi';
import { absoluteUrl, ogImageUrl, canonicalUrl } from '@/lib/urls';

/**
 * Shared chrome for the tools.
 *
 * The tools differ in what they ask and what they answer; they do not differ
 * in how a select looks or what a canonical tag says. Only the second kind of
 * sameness belongs in a shared component — a shared *page* would make the
 * tools into the templates CLAUDE.md forbids.
 *
 * Every tool renders its result inline at its own URL rather than posting to a
 * shared result route. /results is noindex precisely because each parameter
 * combination is a URL; a tool page is one URL per intent, which is the thing
 * search engines should have. Result URLs stay shareable and canonicalise back
 * to the bare tool.
 */

export const selectClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm';
export const inputClass = selectClass;

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: ReactNode;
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

/** Languages a reader is most likely to already have. Same set as /calculator. */
const COMMON_KNOWN = ['es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko', 'ar'];

export const LEVEL_BLURBS: Record<string, string> = {
  A1: 'A1 — a handful of set phrases',
  A2: 'A2 — simple everyday exchanges',
  B1: 'B1 — hold a conversation, handle travel',
  B2: 'B2 — work, study, argue a point',
  C1: 'C1 — precise, flexible use in demanding contexts',
  C2: 'C2 — near-native command',
};

export function LanguageSelect({
  name = 'lang',
  id,
  label,
  defaultValue,
}: {
  name?: string;
  id: string;
  label: string;
  defaultValue: string;
}) {
  return (
    <Field label={label} htmlFor={id}>
      <select id={id} name={name} defaultValue={defaultValue} className={selectClass}>
        {listLanguages().map((l) => (
          <option key={l.code} value={l.code}>
            {l.name}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function LevelSelect({
  id = 'to',
  name = 'to',
  label,
  hint,
  defaultValue,
}: {
  id?: string;
  name?: string;
  label: string;
  hint?: string;
  defaultValue: string;
}) {
  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <select id={id} name={name} defaultValue={defaultValue} className={selectClass}>
        {CEFR_LEVELS.map((level) => (
          <option key={level} value={level}>
            {LEVEL_BLURBS[level]}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function MethodSelect({ defaultValue }: { defaultValue: string }) {
  return (
    <Field
      label="How you will study"
      htmlFor="via"
      hint="The single biggest factor after the language itself — the spread between methods is wider than the spread between difficulty bands."
    >
      <select id="via" name="via" defaultValue={defaultValue} className={selectClass}>
        {listMethods().map((m) => (
          <option key={m.method} value={m.method}>
            {m.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function KnownLanguages({ selected = [] }: { selected?: string[] }) {
  const languages = listLanguages();
  const options = COMMON_KNOWN.map((code) =>
    languages.find((l) => l.code === code)
  ).filter((l): l is NonNullable<typeof l> => Boolean(l));

  return (
    <Field
      label="Languages you already speak"
      hint="Beyond English. A related language can cut the total by a third."
    >
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
        {options.map((l) => (
          <label key={l.code} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="known"
              value={l.code}
              defaultChecked={selected.includes(l.code)}
              className="size-4 rounded border-border"
            />
            {l.name}
          </label>
        ))}
      </div>
    </Field>
  );
}

/**
 * Minutes below two hours, hours above it.
 *
 * "450 minutes a day" is technically what the model returns and nobody reads
 * it as seven and a half hours. The unit has to change where the intuition
 * does, or the tool hides the size of what it is asking for.
 */
export function formatDailyTime(minutes: number): string {
  if (minutes < 120) return `${minutes} minutes`;
  const hours = minutes / 60;
  const shown = Number.isInteger(hours) ? String(hours) : hours.toFixed(1);
  return `${shown} hours`;
}

export function SubmitRow({ label }: { label: string }) {
  return (
    <button
      type="submit"
      className="w-full rounded-lg bg-foreground px-4 py-3 text-sm font-medium text-background sm:w-auto sm:px-8"
    >
      {label}
    </button>
  );
}

/**
 * The answer block. Deliberately one component for every tool: the visual
 * weight of an answer should not depend on whether the answer is a number or
 * a refusal, or readers learn to skim past the refusals.
 */
export function Answer({
  headline,
  children,
  tone = 'normal',
}: {
  headline: string;
  children?: ReactNode;
  tone?: 'normal' | 'warning';
}) {
  return (
    <section
      className={`mt-10 rounded-xl border p-6 sm:p-8 ${
        tone === 'warning'
          ? 'border-foreground/30 bg-foreground/[0.03]'
          : 'border-border'
      }`}
    >
      <h2 className="font-serif text-2xl font-normal tracking-tight sm:text-3xl">
        {headline}
      </h2>
      {children && <div className="mt-4 space-y-4 text-muted-foreground">{children}</div>}
    </section>
  );
}

export function ToolLayout({
  title,
  intro,
  url,
  slug,
  schemaName,
  schemaDescription,
  children,
}: {
  title: string;
  intro: ReactNode;
  url: string;
  /** Registry key. Supplies the explanatory sections and the FAQ. */
  slug?: string;
  schemaName: string;
  schemaDescription: string;
  children: ReactNode;
}) {
  const tool = slug ? getTool(slug) : undefined;
  const faqs = tool?.faqs ?? [];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd
        data={softwareApplicationSchema({
          name: schemaName,
          description: schemaDescription,
          url,
        })}
      />
      {faqs.length > 0 && <JsonLd data={faqSchema(faqs)} />}
      <Header />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-[68ch]">
          <p className="text-sm text-muted-foreground">
            <Link href="/tools" className="underline underline-offset-4">
              Tools
            </Link>
          </p>
          <h1 className="mt-3 font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            {title}
          </h1>
          <div className="mt-4 text-muted-foreground">{intro}</div>
          {children}

          <ToolExplainer slug={slug} />
          {/* After the explanation, not before the form. The reader has had
              the answer and the working by this point. */}
          <SupportLink variant="block" />
        </div>
      </main>
      <Footer />
    </div>
  );
}

/**
 * Head tags for a tool. Canonical is always the bare tool URL, so a shared
 * result link consolidates onto one page instead of spawning near-duplicates.
 */
export function toolHead({
  path,
  locale,
  title,
  description,
}: {
  path: string;
  locale: string;
  title: string;
  description: string;
}) {
  const url = canonicalUrl(path, locale);
  const fullTitle = `${title} | ${envConfigs.app_name}`;
  return {
    meta: [
      { title: fullTitle },
      { name: 'description', content: description },
      { property: 'og:title', content: fullTitle },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: url },
      { property: 'og:image', content: ogImageUrl() },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: url }],
  };
}

/**
 * The explanatory half of a tool page, from the registry.
 *
 * Extracted so /calculator can use it too. The calculator was 277 words while
 * the sub-tools it feeds ran to 900 — the flagship thinner than its
 * tributaries, and it is the page that gets posted to Reddit.
 */
export function ToolExplainer({
  slug,
  footer,
}: {
  slug?: string;
  /** Extra note rendered under the explanation. Used by /calculator. */
  footer?: ReactNode;
}) {
  const tool = slug ? getTool(slug) : undefined;
  if (!tool) return null;
  const faqs = tool.faqs ?? [];

  return (
    <>
          {/* Everything below is per-tool copy from the registry. A tool page
          was a form and one sentence — 200 words on the pages that are
          the product itself, next to 1,900-word scenario pages. */}
      {tool.howItWorks && (
        <section className="mt-14 border-t border-border pt-8">
          <h2 className="font-serif text-2xl font-normal tracking-tight">
            How this is worked out
          </h2>
          {tool.howItWorks.map((para) => (
            <p key={para} className="mt-4 text-muted-foreground">
              {para}
            </p>
          ))}
        </section>
      )}

      {footer}

      {tool.refusal && (
        <section className="mt-12">
          <h2 className="font-serif text-2xl font-normal tracking-tight">
            {tool.refusal.headline}
          </h2>
          <p className="mt-4 text-muted-foreground">{tool.refusal.body}</p>
          <p className="mt-4 text-sm text-muted-foreground">
            Every tool here can decline to answer, and{' '}
            <Link
              href="/blog/what-unreachable-means"
              className="underline underline-offset-4"
            >
              that is the most useful thing they do
            </Link>
            .
          </p>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="mt-12">
          <h2 className="font-serif text-2xl font-normal tracking-tight">
            Common questions
          </h2>
          <dl className="mt-6 space-y-6">
            {faqs.map((f) => (
              <div key={f.question}>
                <dt className="font-medium">{f.question}</dt>
                <dd className="mt-2 text-muted-foreground">{f.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <Sources
        ids={
          tool.slug === 'fsi-categories'
            ? BASELINE_SOURCE_IDS
            : MODEL_SOURCE_IDS
        }
        intro="Everything this tool rests on. The current NFATC programme baseline is printed or transparently derived from the same page; the factors applied on top are ours and are marked as estimates."
      />
    </>
  );
}
