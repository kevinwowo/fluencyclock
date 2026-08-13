import { describe, expect, it } from 'vitest';

import { buildSitemapXml, sitemapEntries } from './sitemap[.]xml';

describe('sitemap locale coverage', () => {
  it('lists every English URL plus the three genuine Chinese URLs', () => {
    const xml = buildSitemapXml();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toHaveLength(sitemapEntries().length + 3);
    expect(locs.some((loc) => loc.endsWith('/zh'))).toBe(true);
    expect(locs.some((loc) => loc.endsWith('/zh/privacy-policy'))).toBe(true);
    expect(locs.some((loc) => loc.endsWith('/zh/terms-of-service'))).toBe(true);
  });

  it('does not advertise Chinese for an untranslated article', () => {
    const xml = buildSitemapXml();
    const block = xml
      .split('<url>')
      .find((part) => part.includes('/how-long-to-learn/spanish</loc>'));
    expect(block).toBeDefined();
    expect(block).not.toContain('hreflang="zh"');
  });

  it('emits reciprocal and self-referencing alternates for translated pages', () => {
    const xml = buildSitemapXml();
    for (const path of ['/privacy-policy', '/zh/privacy-policy']) {
      const block = xml
        .split('<url>')
        .find((part) =>
          part.includes(`${path}</loc>`) &&
          (path.startsWith('/zh/') || !part.includes('/zh/privacy-policy</loc>'))
        );
      expect(block, path).toBeDefined();
      expect(block).toContain('hreflang="en"');
      expect(block).toContain('hreflang="zh"');
      expect(block).toContain('hreflang="x-default"');
    }
  });
});
