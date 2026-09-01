import type { ComponentType } from 'react';

import { baseLocale } from '@/paraglide/runtime.js';

/**
 * Local blog posts written as MDX files in this directory.
 * File naming: `<slug>.<locale>.mdx` (falls back to the base locale).
 * Register every local post slug here — it drives loading and the sitemap.
 *
 * This module is isomorphic (safe in client bundles).
 *
 * The boilerplate's demo posts about ShipAny itself were removed rather than
 * left on a public homepage. What replaced them has a specific brief, set out
 * in docs/CONTENT-PLAN.md: each post traces one widely repeated number to its
 * source, or shows that it has none. Posts that do not do that belong on a
 * scenario page instead, and posts that restate "how long does X take" would
 * compete with one.
 */
export const BLOG_POST_SLUGS = [
  'cantonese-six-or-nine-tones',
  'ebbinghaus-measured-savings',
  'supermemo-ninety-percent-is-a-setting',
  'native-vocabulary-counting-methods',
  'jlpt-nine-hundred-hours',
  'hsk-levels-changed-underneath',
  'bilingualism-and-dementia',
  'critical-period-is-not-a-cliff',
  'how-many-languages-there-are',
  'spanish-speaker-counts',
  'thousand-hour-fluency-claim',
  'character-counts-two-official-lists',
  'ten-thousand-hours',
  'fifteen-minutes-a-day',
  'app-only-ceiling',
  'fsi-category-confusion',
  'japanese-vs-chinese-difficulty',
  'fluent-has-no-definition',
  'no-ilr-cefr-crosswalk',
  'writing-system-is-the-small-part',
  'why-self-study-stalls',
  'hsk-cefr-dispute',
  'cefr-levels-explained',
  'dutch-easiest-and-hardest',
  'the-free-route',
  'buy-once-or-subscribe',
  'fsi-600-hours-misquoted',
  'listening-is-the-time-sink',
  'related-language-head-start',
  'where-this-model-is-wrong',
  'immersion-how-much-faster',
  'how-many-words-fluent',
  'adults-vs-children',
  'duolingo-34-hours',
  'hardest-language-lists-disagree',
  'what-unreachable-means',
  'two-languages-at-once',
  'cantonese-is-not-a-dialect',
  'arabic-which-arabic',
  'streaks-measure-the-wrong-thing',
  'plateau-is-the-shape',
  'what-a-tutor-actually-buys',
] as const satisfies readonly string[];

export type BlogPostMeta = {
  title: string;
  description: string;
  /** Search/social title can be shorter than the editorial H1. */
  seo_title?: string;
  /** Search/social description can be tighter than the visible standfirst. */
  seo_description?: string;
  created_at: string;
  /** Date of the latest substantive editorial revision, when applicable. */
  updated_at?: string;
  author_name?: string;
  author_image?: string;
  image?: string;
  /**
   * Written but not signed off. Drafts render at their own URL so they can be
   * read and corrected, and are kept out of the index, the sitemap, and the
   * nav count until a person has checked them.
   *
   * This is the review gate CLAUDE.md asks for. These posts trace other
   * people's sourcing errors, which is precisely the genre where an
   * unreviewed mistake is most embarrassing — so nothing publishes itself.
   *
   * Required, not optional. It was optional and defaulted to false, which
   * meant the one thing an author is most likely to forget was also the thing
   * that silently skipped the review gate. Omitting it is now a type error,
   * so the choice has to be made rather than defaulted into.
   */
  draft: boolean;
};

type PostModule = {
  default: ComponentType;
  meta: BlogPostMeta;
};

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  seoTitle?: string;
  seoDescription?: string;
  /** Locale of the MDX actually resolved, which may differ after fallback. */
  contentLocale: string;
  image?: string;
  /** ISO date string — serializable across loader/server-fn boundaries */
  createdAt: string;
  /** ISO date string; falls back to createdAt when the post was never revised. */
  updatedAt: string;
  authorName?: string;
  authorImage?: string;
  /**
   * Always 'local'. Kept as a discriminant so a future source (an imported
   * feed, say) is additive rather than a breaking change.
   */
  source: 'local';
  /** Awaiting human review. Excluded from the index and the sitemap. */
  draft: boolean;
};

export type BlogPostDetail = BlogPost;

// Eagerly bundle the local MDX posts (small markdown files), mirroring the
// static-pages pattern. Keys are absolute from the project root.
const postModules = import.meta.glob<PostModule>('/src/content/posts/*.mdx', {
  eager: true,
});

export function resolveLocalPost(
  slug: string,
  locale: string
): { mod: PostModule; locale: string } | null {
  if (!BLOG_POST_SLUGS.includes(slug as (typeof BLOG_POST_SLUGS)[number])) {
    return null;
  }
  const exact = postModules[`/src/content/posts/${slug}.${locale}.mdx`];
  if (exact) return { mod: exact, locale };
  const fallback = postModules[`/src/content/posts/${slug}.${baseLocale}.mdx`];
  return fallback ? { mod: fallback, locale: baseLocale } : null;
}

export function loadLocalPost(slug: string, locale: string): PostModule | null {
  return resolveLocalPost(slug, locale)?.mod ?? null;
}

function localPostToItem(
  slug: string,
  meta: BlogPostMeta,
  contentLocale: string
): BlogPost {
  return {
    slug,
    title: meta.title,
    description: meta.description,
    seoTitle: meta.seo_title,
    seoDescription: meta.seo_description,
    contentLocale,
    image: meta.image,
    draft: meta.draft,
    createdAt: new Date(meta.created_at).toISOString(),
    updatedAt: new Date(meta.updated_at ?? meta.created_at).toISOString(),
    authorName: meta.author_name,
    authorImage: meta.author_image,
    source: 'local',
  };
}

/** Reviewed and publishable. What the index, the sitemap and the nav use. */
export function publishedPosts(locale: string = baseLocale): BlogPost[] {
  return getLocalPosts(locale).filter((p) => !p.draft);
}

/** All local posts for a locale, newest first — drafts included. */
export function getLocalPosts(locale: string): BlogPost[] {
  return BLOG_POST_SLUGS.map((slug) => ({
    slug: slug as string,
    resolved: resolveLocalPost(slug, locale),
  }))
    .filter(
      (m): m is {
        slug: string;
        resolved: { mod: PostModule; locale: string };
      } => m.resolved !== null
    )
    .map(({ slug, resolved }) =>
      localPostToItem(slug, resolved.mod.meta, resolved.locale)
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export function formatPostDate(dateIso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: locale === 'zh' ? 'long' : 'short',
    day: 'numeric',
    // Frontmatter dates are calendar dates, not moments in the reader's
    // timezone. Without this, 2026-09-01 renders as Aug 31 in the Americas.
    timeZone: 'UTC',
  }).format(new Date(dateIso));
}
