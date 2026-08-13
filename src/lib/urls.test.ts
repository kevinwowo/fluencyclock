import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  TRANSLATED_PATHS,
  alternateLinks,
  canonicalUrl,
  hasTranslation,
} from './urls';

/**
 * The site routes /zh for every path and only three of them have Chinese
 * *content*. Two things went wrong because of that gap, on ninety-seven
 * pages each:
 *
 *   - Every page declared `hreflang="zh"`, telling Google a Chinese version
 *     existed and then serving English.
 *   - Every /zh page canonicalised to itself, so the same English text sat on
 *     two URLs competing with each other.
 *
 * And the alternates were emitted from the root layout, which does not know
 * what page it is rendering — so all of them pointed at the homepage rather
 * than at the equivalent page. An alternate to the wrong page is worse than
 * no alternate.
 */

describe('translated paths are real', () => {
  it('has a Chinese file behind every non-root entry', () => {
    // The landing page is translated through the message catalogue and has no
    // .zh.mdx; everything else on the list must have one, or the list is
    // claiming a translation that does not exist.
    for (const path of TRANSLATED_PATHS) {
      if (path === '/') continue;
      const slug = path.replace(/^\//, '');
      expect(
        existsSync(join(process.cwd(), `src/content/pages/${slug}.zh.mdx`)),
        `${path} is listed as translated but has no .zh.mdx`
      ).toBe(true);
    }
  });
});

describe('hreflang describes what exists', () => {
  it('offers Chinese only where there is Chinese', () => {
    expect(hasTranslation('/privacy-policy', 'zh')).toBe(true);
    expect(hasTranslation('/how-long-to-learn/spanish', 'zh')).toBe(false);
    expect(hasTranslation('/blog/ten-thousand-hours', 'zh')).toBe(false);
  });

  it('always offers English, since English is the source', () => {
    for (const p of ['/', '/tools', '/blog/ten-thousand-hours']) {
      expect(hasTranslation(p, 'en'), p).toBe(true);
    }
  });

  it('emits one alternate for an untranslated page and two for a translated one', () => {
    expect(alternateLinks('/how-long-to-learn/spanish')).toHaveLength(1);
    expect(alternateLinks('/privacy-policy')).toHaveLength(2);
  });

  it('points an alternate at the same page, not the homepage', () => {
    // The root layout pointed every alternate at `/`. This is the check that
    // would have caught it.
    for (const link of alternateLinks('/privacy-policy')) {
      expect(link.href, link.hrefLang).toContain('privacy-policy');
    }
  });
});

describe('canonical resolves duplicates', () => {
  it('sends an untranslated Chinese page to its English original', () => {
    const c = canonicalUrl('/how-long-to-learn/spanish', 'zh');
    expect(c).not.toContain('/zh');
    expect(c).toContain('/how-long-to-learn/spanish');
  });

  it('lets a genuinely translated page canonicalise to itself', () => {
    expect(canonicalUrl('/privacy-policy', 'zh')).toContain('/zh');
  });

  it('leaves English pages alone', () => {
    expect(canonicalUrl('/tools', 'en')).not.toContain('/zh');
  });
});
