import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * Head tags, checked at the source rather than by crawling.
 *
 * The homepage shipped with no `title` at all — it inherited the bare app
 * name from the root, so the most linked page on the site said nothing about
 * what it was, and had no OG tags either. Nothing caught it because no test
 * had ever looked at a route's head, and a crawl only finds it if somebody
 * runs one and reads the output.
 *
 * These are crude string checks on purpose. They are not trying to validate
 * the tags; they are trying to make it impossible to ship a route that
 * forgot them.
 */

const read = (p: string) => readFileSync(join(process.cwd(), p), 'utf8');

/** Every route that renders a page a human is meant to land on. */
const PAGE_ROUTES = [
  'src/routes/index.tsx',
  'src/routes/calculator.tsx',
  'src/routes/about.tsx',
  'src/routes/how-we-test.tsx',
  'src/routes/how-long-to-learn.index.tsx',
  'src/routes/how-long-to-learn.$language.tsx',
  'src/routes/hardest-languages-to-learn.tsx',
  'src/routes/language-levels.$language.tsx',
  'src/routes/easiest-languages-to-learn.tsx',
  'src/routes/courses/index.tsx',
  'src/routes/courses/$slug.tsx',
  'src/routes/compare/index.tsx',
  'src/routes/compare/$pair.tsx',
  'src/routes/tools.index.tsx',
  'src/routes/tools.hours-per-day.tsx',
  'src/routes/tools.can-i-learn-in.tsx',
  'src/routes/tools.known-language-boost.tsx',
  'src/routes/tools.compare-languages.tsx',
  'src/routes/tools.cost-to-learn.tsx',
  'src/routes/tools.fsi-categories.tsx',
  'src/routes/tools.which-language.tsx',
  'src/routes/blog/index.tsx',
  'src/routes/blog/$slug.tsx',
  'src/routes/(pages)/-static-page.tsx',
];

/** The tool routes share a helper, so they satisfy these through `toolHead`. */
const VIA_HELPER = /toolHead\(/;

describe('every page route sets its own head', () => {
  it('declares a title', () => {
    for (const route of PAGE_ROUTES) {
      const src = read(route);
      expect(
        /\{\s*title\b/.test(src) || VIA_HELPER.test(src),
        `${route} sets no title`
      ).toBe(true);
    }
  });

  it('declares a meta description', () => {
    for (const route of PAGE_ROUTES) {
      const src = read(route);
      expect(
        src.includes("name: 'description'") ||
          src.includes('name: "description"') ||
          VIA_HELPER.test(src),
        `${route} sets no description`
      ).toBe(true);
    }
  });

  it('declares a canonical link', () => {
    // Without one, every query-string variant of a tool is a separate URL as
    // far as a crawler is concerned.
    for (const route of PAGE_ROUTES) {
      const src = read(route);
      expect(
        src.includes("rel: 'canonical'") || VIA_HELPER.test(src),
        `${route} sets no canonical`
      ).toBe(true);
    }
  });

  it('declares an og:image', () => {
    // A share with no card is a wasted preview, and the cards are generated
    // and free — there is no reason for a page to lack one.
    for (const route of PAGE_ROUTES) {
      const src = read(route);
      expect(
        src.includes('og:image') || VIA_HELPER.test(src),
        `${route} sets no og:image`
      ).toBe(true);
    }
  });
});

describe('site ownership', () => {
  it('keeps the Google Search Console verification tag in the root head', () => {
    const root = read('src/routes/__root.tsx');
    expect(root).toContain("name: 'google-site-verification'");
    expect(root).toMatch(/content: '[A-Za-z0-9_-]{20,}'/);
  });

  it('keeps the Impact publisher verification tag in the root head', () => {
    const root = read('src/routes/__root.tsx');
    expect(root).toContain('name="impact-site-verification"');
    expect(root).toMatch(/value: '[a-f0-9-]{36}'/);
  });

  it('keeps the validated AdSense connection script in the root head', () => {
    const root = read('src/routes/__root.tsx');
    const script = read('src/components/adsense/adsense-script.tsx');

    expect(root).toContain('<AdSenseScript clientId={adsenseClientId} />');
    expect(root.indexOf('<AdSenseScript')).toBeLessThan(
      root.indexOf('</head>')
    );
    expect(script).toContain('pagead2.googlesyndication.com/pagead/js');
    expect(script).toContain('crossOrigin="anonymous"');
    expect(script).toContain('async');
  });

  it('publishes the authorized Google seller at the site root', () => {
    expect(read('public/ads.txt').trim()).toBe(
      'google.com, pub-7648360268202626, DIRECT, f08c47fec0942fa0'
    );
  });
});
