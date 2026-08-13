import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * Where the tip link may appear.
 *
 * The rule is the same one that governs affiliate links: never ask twice for
 * one visit. A course page already carries a commercial ask, so a tip request
 * there is a second one, and a reader who notices both has been asked to fund
 * the site in two different ways on the page where it earns most.
 *
 * The other half of the rule is that the copy names the affiliate income. A
 * tip request implying this is the site's only revenue would be exactly the
 * quiet omission the rest of the project argues against.
 */

const read = (p: string) => readFileSync(join(process.cwd(), p), 'utf8');
const uses = (p: string) => read(p).includes('<SupportLink');

describe('the tip link', () => {
  it('appears on the tools and the calculator', () => {
    expect(uses('src/components/tool-shell.tsx'), 'tool pages').toBe(true);
    expect(uses('src/routes/calculator.tsx'), 'calculator').toBe(true);
  });

  it('never appears where an affiliate link already asks', () => {
    for (const file of [
      'src/routes/courses/$slug.tsx',
      'src/routes/compare/$pair.tsx',
      'src/components/merchant-analysis.tsx',
      'src/components/comparison-analysis.tsx',
      'src/components/course-options.tsx',
    ]) {
      expect(uses(file), `${file} asks twice`).toBe(false);
    }
  });

  it('discloses the affiliate revenue in the ask', () => {
    const src = read('src/components/support-link.tsx');
    expect(src).toMatch(/commission/i);
    expect(src).toContain('/how-we-test');
  });

  it('renders nothing until an account exists', () => {
    // An unset env var must produce absence, not a broken link to an empty
    // href — which is what a naive default would ship on launch day.
    const src = read('src/components/support-link.tsx');
    expect(src).toMatch(/if \(!url\) return null/);
  });

  it('is disclosed on both legal pages, in both languages', () => {
    // Adding it made "nothing is sold here, no payments" incomplete. The pages
    // now have to say a third party takes money on our behalf.
    for (const f of [
      'src/content/pages/privacy-policy.en.mdx',
      'src/content/pages/privacy-policy.zh.mdx',
      'src/content/pages/terms-of-service.en.mdx',
      'src/content/pages/terms-of-service.zh.mdx',
    ]) {
      expect(read(f), `${f} does not mention the tip link`).toMatch(
        /Buy Me a Coffee/
      );
    }
  });
});
