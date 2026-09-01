import type { ComponentType } from 'react';

import { getLanguage } from '@/lib/fsi';
import { baseLocale } from '@/paraglide/runtime.js';

/**
 * Level pages — "what are the Spanish proficiency levels".
 *
 * A separate intent from the scenario pages, and the keyword data says so.
 * `docs/KEYWORDS.md` recorded this cluster as dead at 10-20/month; that was
 * wrong, and wrong for an instructive reason. The figure came from broad-match
 * exports seeded on `language` and `cefr`, and broad match only returns
 * keywords containing the seed. `spanish proficiency levels` contains neither
 * word, so the whole cluster was structurally invisible. A competitor export
 * (lingoda.com, 2026-08-29) put it at 35,350/month, median KD 15 for Spanish.
 *
 * `cefr` is our jargon. Readers search for *levels*.
 *
 * WHAT THIS PAGE IS NOT: a page per CEFR level per language. `a2 level
 * spanish`, `b1 level spanish` and `b2 level spanish` are the same intent by
 * this project's own 80% test — one page answers all three. Per-level pages
 * are the bulk-template pattern CLAUDE.md forbids, and the earlier "180 pages"
 * warning stands even though the volume behind it was misread.
 *
 * Adding a language means writing its MDX, not adding a config line. Same rule
 * as the scenario pages: the shared part is the computed hours table, and the
 * prose has to say something true about that language's levels or the page
 * should not exist.
 */

/** Registered level-page slugs. One entry per hand-written page. */
export const LEVEL_PAGE_SLUGS = ['spanish'] as const;

export type LevelPageSlug = (typeof LEVEL_PAGE_SLUGS)[number];

export type LevelPageMeta = {
  /** URL segment, e.g. 'spanish'. */
  slug: string;
  /** Language code in src/lib/fsi/languages.ts — ties the page to the model. */
  languageCode: string;
  title: string;
  description: string;
  /** Compact search/social title; the editorial H1 remains `title`. */
  seo_title?: string;
  /** Compact search/social description; visible standfirst remains unchanged. */
  seo_description?: string;
  /**
   * The direct answer, rendered before anything else. Same reasoning as the
   * scenario pages: if an AI summary is going to lift a sentence, it should
   * be ours and it should carry our attribution.
   */
  shortAnswer: string;
  faqs: { question: string; answer: string }[];
  updated_at: string;
  /** Social card basename under public/og/. */
  ogImage?: string;
  /** Drafts render but are noindex and stay out of the sitemap. */
  draft?: boolean;
};

type LevelPageModule = {
  default: ComponentType;
  meta: LevelPageMeta;
};

const modules = import.meta.glob<LevelPageModule>(
  '/src/content/levels/*.mdx',
  { eager: true }
);

export function resolveLevelPage(
  slug: string,
  locale: string
): { mod: LevelPageModule; locale: string } | null {
  if (!LEVEL_PAGE_SLUGS.includes(slug as LevelPageSlug)) return null;
  const exact = modules[`/src/content/levels/${slug}.${locale}.mdx`];
  if (exact) return { mod: exact, locale };
  const fallback = modules[`/src/content/levels/${slug}.${baseLocale}.mdx`];
  return fallback ? { mod: fallback, locale: baseLocale } : null;
}

export function loadLevelPage(
  slug: string,
  locale: string
): LevelPageModule | null {
  return resolveLevelPage(slug, locale)?.mod ?? null;
}

export function listLevelPages(locale: string = baseLocale): LevelPageMeta[] {
  return LEVEL_PAGE_SLUGS.map(
    (slug) => loadLevelPage(slug, locale)?.meta
  ).filter((meta): meta is LevelPageMeta => Boolean(meta));
}

/** Eligible for the sitemap: published, and tied to a language the model knows. */
export function publishedLevelPages(
  locale: string = baseLocale
): LevelPageMeta[] {
  return listLevelPages(locale).filter(
    (meta) => !meta.draft && Boolean(getLanguage(meta.languageCode))
  );
}
