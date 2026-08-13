import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { LANGUAGE_PAGE_SLUGS, languagePageHref } from './language-page-links';

describe('language article links', () => {
  it('points every mapped language at a real article', () => {
    for (const [code, slug] of Object.entries(LANGUAGE_PAGE_SLUGS)) {
      expect(
        existsSync(join(process.cwd(), `src/content/scenarios/${slug}.en.mdx`)),
        `${code} maps to missing scenario ${slug}`
      ).toBe(true);
    }
  });

  it('uses editorial slugs instead of model codes', () => {
    expect(languagePageHref('es')).toBe('/how-long-to-learn/spanish');
    expect(languagePageHref('de')).toBe('/how-long-to-learn/german');
    expect(languagePageHref('ru')).toBe('/how-long-to-learn/russian');
    expect(languagePageHref('ja')).toBe('/how-long-to-learn/japanese');
  });

  it('does not invent a landing page for an uncovered language', () => {
    expect(languagePageHref('ms')).toBeNull();
  });
});
