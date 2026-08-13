import type { ComponentType } from 'react';

import { getLanguage } from '@/lib/fsi';
import { baseLocale } from '@/paraglide/runtime.js';

/**
 * Scenario pages — "how long does it take to learn X".
 *
 * These are the only pages on the site with real search volume. The
 * calculator's own keywords barely register; `how long does it take to learn
 * chinese` does. So this is the front door, and the calculator is what it
 * opens onto.
 *
 * Every page must say something true about *that language* — its writing
 * system, where learners actually stall, what the tone or case system costs.
 * Swapping a language name into a shared template is the bulk-page pattern
 * CLAUDE.md forbids, and 2026 Google treats it as exactly what it is.
 *
 * File naming mirrors the blog: `<slug>.<locale>.mdx`, falling back to the
 * base locale.
 */

/** Registered scenario slugs. Adding one means writing the MDX, not a config line. */
export const SCENARIO_SLUGS = [
  'chinese',
  'japanese',
  'korean',
  'arabic',
  'russian',
  'greek',
  'german',
  'french',
  'spanish',
  'italian',
  'portuguese',
  'dutch',
  // Not in the FSI model. The page renders without the hour stats and the
  // method chart, because there is no authoritative figure to put there —
  // which is the whole point of it. See sign-language.en.mdx.
  'sign-language',
  'latin',
  'polish',
  'turkish',
  'hebrew',
  'vietnamese',
  'swedish',
  'norwegian',
  'danish',
  'thai',
  'hindi',
  'finnish',
  'hungarian',
  'czech',
  'ukrainian',
  'romanian',
  'indonesian',
  'cantonese',
  'persian',
  'swahili',
  'tagalog',
] as const;

export type ScenarioSlug = (typeof SCENARIO_SLUGS)[number];

export type ScenarioMeta = {
  /** URL segment, e.g. 'chinese'. */
  slug: string;
  /** Language code in src/lib/fsi/languages.ts — ties the page to the model. */
  languageCode: string;
  title: string;
  description: string;
  /**
   * The direct answer, rendered above the fold and before anything else.
   *
   * AI Overviews cut clickthrough on informational queries sharply. Leading
   * with the answer means the summary that gets lifted is ours and carries
   * our attribution; burying it wins nothing and annoys the reader who did
   * click.
   */
  shortAnswer: string;
  faqs: { question: string; answer: string }[];
  updated_at: string;
  /**
   * Social card basename under public/og/. Falls back to the default card
   * when a language-specific one has not been generated — a shared link with
   * a generic preview beats one with a broken image.
   */
  ogImage?: string;
  /**
   * True when FSI publishes no figure for this language, so the page carries
   * no hour count and the calculator does not cover it.
   *
   * Explicit rather than inferred from `getLanguage()` returning undefined.
   * Inferring it once silently dropped the page out of the sitemap and the
   * index — and an unmodelled page is a deliberate editorial decision, not a
   * lookup miss.
   */
  unmodelled?: boolean;
  /**
   * Drafts render in development but are noindex and stay out of the sitemap.
   * Content ships only after a human has read it — see CLAUDE.md.
   */
  draft?: boolean;
};

type ScenarioModule = {
  default: ComponentType;
  meta: ScenarioMeta;
};

const modules = import.meta.glob<ScenarioModule>(
  '/src/content/scenarios/*.mdx',
  { eager: true }
);

export function loadScenario(
  slug: string,
  locale: string
): ScenarioModule | null {
  if (!SCENARIO_SLUGS.includes(slug as ScenarioSlug)) return null;
  return (
    modules[`/src/content/scenarios/${slug}.${locale}.mdx`] ??
    modules[`/src/content/scenarios/${slug}.${baseLocale}.mdx`] ??
    null
  );
}

export function listScenarios(locale: string = baseLocale): ScenarioMeta[] {
  return SCENARIO_SLUGS.map((slug) => loadScenario(slug, locale)?.meta).filter(
    (meta): meta is ScenarioMeta => Boolean(meta)
  );
}

/** Scenarios eligible for the sitemap: published, and tied to a known language. */
export function publishedScenarios(locale: string = baseLocale): ScenarioMeta[] {
  return listScenarios(locale).filter(
    (meta) =>
      !meta.draft &&
      // Unmodelled pages publish too. They are the ones saying no figure
      // exists, which is only useful if people can find them.
      (meta.unmodelled || Boolean(getLanguage(meta.languageCode)))
  );
}
