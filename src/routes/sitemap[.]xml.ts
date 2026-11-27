import { createFileRoute } from '@tanstack/react-router';

import { envConfigs } from '@/config';
import { publishedPosts } from '@/content/posts';
import { publishedLevelPages } from '@/content/levels';
import { publishedScenarios } from '@/content/scenarios';
import { listComparisons } from '@/data/comparisons';
import { listMerchants } from '@/data/merchants';
import { liveTools, toolHref } from '@/data/tools';
import { baseLocale, locales, localizeUrl } from '@/paraglide/runtime.js';
import { hasTranslation } from '@/lib/urls';

/**
 * Indexable fixed paths.
 *
 * `/results` must never appear here — it is a query-param result view and
 * carries `noindex`. See docs/SEO.md.
 */
const STATIC_PATHS = [
  '',
  '/calculator',
  '/how-we-test',
  '/how-long-to-learn',
  '/hardest-languages-to-learn',
  '/easiest-languages-to-learn',
  '/about',
  '/courses',
  '/compare',
  '/tools',
  '/privacy-policy',
  '/terms-of-service',
  '/contact',
  '/editorial-policy',
  // Live tools only. `liveTools()` is the same gate the nav uses, so a tool
  // cannot be submitted to search engines before it has a route.
  ...liveTools()
    .map(toolHref)
    .filter((href) => href !== '/calculator'),
  // '/blog' is appended below only when posts exist. Submitting an empty
  // index page is asking Google to judge the site on a page that says
  // "No posts yet".
  ...(publishedPosts(baseLocale).length ? ['/blog'] : []),
];

type Entry = {
  path: string;
  lastModified?: string;
  changeFrequency: string;
  priority: number;
};

function urlFor(path: string, locale: string): string {
  return localizeUrl(`${envConfigs.app_url}${path || '/'}`, {
    locale: locale as (typeof locales)[number],
  }).href;
}

function entryXml(e: Entry, locale: (typeof locales)[number]): string {
  const translated = locales.filter((loc) => hasTranslation(e.path || '/', loc));
  const alternates = translated.length > 1
    ? [
        ...translated.map(
          (loc) =>
            `    <xhtml:link rel="alternate" hreflang="${loc}" href="${urlFor(e.path, loc)}"/>`
        ),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${urlFor(e.path, baseLocale)}"/>`,
      ].join('\n')
    : '';
  return [
    '  <url>',
    `    <loc>${urlFor(e.path, locale)}</loc>`,
    alternates || null,
    e.lastModified ? `    <lastmod>${e.lastModified}</lastmod>` : null,
    `    <changefreq>${e.changeFrequency}</changefreq>`,
    `    <priority>${e.priority}</priority>`,
    '  </url>',
  ]
    .filter(Boolean)
    .join('\n');
}

export function sitemapEntries(): Entry[] {
  const entries: Entry[] = STATIC_PATHS.map((path) => ({
    path,
    changeFrequency: path === '/blog' ? 'daily' : 'weekly',
    priority: path === '' ? 1 : 0.8,
  }));

  for (const post of publishedPosts(baseLocale)) {
    entries.push({
      path: `/blog/${post.slug}`,
      lastModified: post.createdAt,
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }

  for (const scenario of publishedScenarios(baseLocale)) {
    entries.push({
      path: `/how-long-to-learn/${scenario.slug}`,
      lastModified: scenario.updated_at,
      changeFrequency: 'monthly',
      priority: 0.9,
    });
  }

  for (const page of publishedLevelPages(baseLocale)) {
    entries.push({
      path: `/language-levels/${page.slug}`,
      lastModified: page.updated_at,
      changeFrequency: 'monthly',
      priority: 0.8,
    });
  }

  for (const merchant of listMerchants()) {
    entries.push({
      path: `/courses/${merchant.slug}`,
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  for (const comparison of listComparisons()) {
    entries.push({
      path: `/compare/${comparison.slug}`,
      lastModified: comparison.updated_at,
      changeFrequency: 'monthly',
      priority: 0.8,
    });
  }

  return entries;
}

export function buildSitemapXml(): string {
  const urls = sitemapEntries().flatMap((entry) =>
    locales
      .filter((locale) => hasTranslation(entry.path || '/', locale))
      .map((locale) => entryXml(entry, locale))
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        return new Response(buildSitemapXml(), {
          headers: { 'Content-Type': 'application/xml' },
        });
      },
    },
  },
});
