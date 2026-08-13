import { describe, expect, it } from 'vitest';

import { COMPARISONS, listComparisons, resolveComparison } from './comparisons';
import { MERCHANTS } from './merchants';

describe('comparison registry integrity', () => {
  it('uses unique slugs', () => {
    const slugs = COMPARISONS.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('references merchants that exist', () => {
    for (const c of COMPARISONS) {
      expect(resolveComparison(c.slug), c.slug).not.toBeNull();
    }
  });

  it('never compares a merchant with itself', () => {
    for (const c of COMPARISONS) {
      expect(c.aSlug, c.slug).not.toBe(c.bSlug);
    }
  });

  it('names both merchants in the slug, in order', () => {
    // `a-vs-b` is what people type; a slug that does not match its merchants
    // means the URL and the page disagree.
    for (const c of COMPARISONS) {
      expect(c.slug, c.slug).toBe(`${c.aSlug}-vs-${c.bSlug}`);
    }
  });

  it('does not ship the same pair twice in either direction', () => {
    const seen = new Set<string>();
    for (const c of COMPARISONS) {
      const key = [c.aSlug, c.bSlug].sort().join('|');
      expect(seen.has(key), `${c.slug} duplicates an existing pair`).toBe(false);
      seen.add(key);
    }
  });
});

describe('editorial requirements', () => {
  it('gives every comparison a real verdict, not a stub', () => {
    // If there is nothing specific to say about a choice, the page should not
    // exist. These floors are what stops a template creeping back in.
    for (const c of COMPARISONS) {
      expect(c.theDifference.length, c.slug).toBeGreaterThan(60);
      expect(c.pickA.length, c.slug).toBeGreaterThan(40);
      expect(c.pickB.length, c.slug).toBeGreaterThan(40);
      expect(c.updated_at, c.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('writes a distinct verdict for each side', () => {
    for (const c of COMPARISONS) {
      expect(c.pickA, c.slug).not.toBe(c.pickB);
    }
  });

  it('stays curated rather than exhaustive', () => {
    // Six merchants make fifteen pairs. Shipping all of them would be the
    // bulk-page pattern CLAUDE.md forbids — "Rocket vs Anki" is not a choice
    // anyone is weighing.
    const possiblePairs = (MERCHANTS.length * (MERCHANTS.length - 1)) / 2;
    expect(listComparisons().length).toBeLessThan(possiblePairs / 2);
  });
});
