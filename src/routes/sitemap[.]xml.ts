import { createFileRoute } from '@tanstack/react-router';

import { envConfigs } from '@/config';
import { publishedPosts } from '@/content/posts';
import { publishedScenarios } from '@/content/scenarios';
import { listComparisons } from '@/data/comparisons';
import { listMerchants } from '@/data/merchants';
import { liveTools, toolHref } from '@/data/tools';
import { baseLocale, locales, localizeUrl } from '@/paraglide/runtime.js';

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

function entryXml(e: Entry): string {
  const alternates = locales
    .map(
      (loc) =>
        `    <xhtml:link rel="alternate" hreflang="${loc}" href="${urlFor(e.path, loc)}"/>`
    )
    .join('\n');
  return [
    '  <url>',
    `    <loc>${urlFor(e.path, baseLocale)}</loc>`,
    alternates,
    e.lastModified ? `    <lastmod>${e.lastModified}</lastmod>` : null,
    `    <changefreq>${e.changeFrequency}</changefreq>`,
    `    <priority>${e.priority}</priority>`,
    '  </url>',
  ]
    .filter(Boolean)
    .join('\n');
}

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const entries: Entry[] = STATIC_PATHS.map((path) => ({
          path,
          changeFrequency: path === '/blog' ? 'daily' : 'weekly',
          priority: path === '' ? 1 : 0.8,
        }));

        // Posts are MDX files in git — no database branch to fall back to.
        for (const post of publishedPosts(baseLocale)) {
          entries.push({
            path: `/blog/${post.slug}`,
            lastModified: post.createdAt,
            changeFrequency: 'monthly',
            priority: 0.6,
          });
        }

        // Scenario pages — the entry points that carry search volume.
        // Drafts are excluded: content ships after a human has read it.
        for (const scenario of publishedScenarios(baseLocale)) {
          entries.push({
            path: `/how-long-to-learn/${scenario.slug}`,
            lastModified: scenario.updated_at,
            changeFrequency: 'monthly',
            priority: 0.9,
          });
        }

        // Merchant pages, generated from the registry rather than hardcoded so
        // adding a merchant cannot silently leave it out of the sitemap.
        for (const merchant of listMerchants()) {
          entries.push({
            path: `/courses/${merchant.slug}`,
            changeFrequency: 'monthly',
            priority: 0.7,
          });
        }

        // Curated comparisons — a short hand-written list, not every pair.
        for (const comparison of listComparisons()) {
          entries.push({
            path: `/compare/${comparison.slug}`,
            lastModified: comparison.updated_at,
            changeFrequency: 'monthly',
            priority: 0.8,
          });
        }

        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
          ...entries.map(entryXml),
          '</urlset>',
          '',
        ].join('\n');

        return new Response(xml, {
          headers: { 'Content-Type': 'application/xml' },
        });
      },
    },
  },
});
