import { describe, expect, it } from 'vitest';

import { noBaselineSourceIds } from '@/data/sources';
import { getLanguage } from '@/lib/fsi';

import { SCENARIO_SLUGS, listScenarios, publishedScenarios } from './index';

const scenarios = listScenarios('en');

describe('scenario registry integrity', () => {
  it('loads every registered slug', () => {
    expect(scenarios.map((s) => s.slug).sort()).toEqual(
      [...SCENARIO_SLUGS].sort()
    );
  });

  it('ties every scenario to a model language unless it says otherwise', () => {
    // A page with no FSI figure is allowed, but it has to declare itself.
    // Inferring it from a failed lookup once dropped the page out of the
    // sitemap without anything failing.
    for (const s of scenarios) {
      if (s.unmodelled) {
        expect(getLanguage(s.languageCode), s.slug).toBeUndefined();
      } else {
        expect(getLanguage(s.languageCode), s.slug).toBeDefined();
      }
    }
  });

  it('gives every unmodelled page its own substitute sources', () => {
    // These pages exist to say "no figure exists, here is what does". With no
    // sources they are an unsupported assertion — the one thing this site is
    // not allowed to publish. Pooling them into one shared list once put the
    // Registry of Interpreters for the Deaf on the Latin page, so the lists
    // are per-slug and non-empty.
    const unmodelled = scenarios.filter((s) => s.unmodelled);
    expect(unmodelled.length).toBeGreaterThan(0);
    const seen = new Map<string, string>();
    for (const s of unmodelled) {
      const ids = noBaselineSourceIds(s.slug);
      expect(ids.length, `${s.slug} cites nothing`).toBeGreaterThan(0);
      // A source shared between two unmodelled pages is the pooling bug
      // coming back. FSI substitutes are language-specific by nature.
      for (const id of ids) {
        expect(
          seen.get(id),
          `${s.slug} shares source "${id}" with ${seen.get(id)}`
        ).toBeUndefined();
        seen.set(id, s.slug);
      }
    }
  });

  it('does not write up the same language twice', () => {
    const codes = scenarios.map((s) => s.languageCode);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('dates every page so the reader can judge how stale it is', () => {
    for (const s of scenarios) {
      expect(s.updated_at, s.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe('editorial requirements', () => {
  it('leads with a direct answer long enough to be one', () => {
    // The opening paragraph is what an AI Overview lifts. A stub there wins
    // nothing and wastes the only summary we get to control.
    for (const s of scenarios) {
      expect(s.shortAnswer.length, s.slug).toBeGreaterThan(180);
    }
  });

  it('names the actual hour figure in the short answer', () => {
    // A page about how long something takes should say a number before the
    // reader has to scroll — unless the point of the page is that there is
    // no number, in which case it has to say that instead.
    for (const s of scenarios.filter((x) => !x.unmodelled)) {
      expect(s.shortAnswer, s.slug).toMatch(/\d{3}/);
    }
    for (const s of scenarios.filter((x) => x.unmodelled)) {
      expect(s.shortAnswer, s.slug).toMatch(
        /no (?:current )?authoritative (?:hour )?figure|no (?:comparable )?(?:universal )?(?:hour )?figure|nobody can/i
      );
    }
  });

  it('carries enough questions to be worth FAQ markup', () => {
    for (const s of scenarios) {
      expect(s.faqs.length, s.slug).toBeGreaterThanOrEqual(4);
      for (const faq of s.faqs) {
        expect(faq.question.length, s.slug).toBeGreaterThan(15);
        expect(faq.answer.length, s.slug).toBeGreaterThan(80);
      }
    }
  });

  it('asks a different set of questions on every page', () => {
    // The check that stops these becoming templates: if two languages share a
    // question verbatim, the page is not saying anything language-specific.
    const seen = new Map<string, string>();
    for (const s of scenarios) {
      for (const faq of s.faqs) {
        const previous = seen.get(faq.question);
        expect(
          previous,
          `${s.slug} repeats a question from ${previous}`
        ).toBeUndefined();
        seen.set(faq.question, s.slug);
      }
    }
  });

  it('writes a distinct description and answer per page', () => {
    const descriptions = new Set(scenarios.map((s) => s.description));
    const answers = new Set(scenarios.map((s) => s.shortAnswer));
    expect(descriptions.size).toBe(scenarios.length);
    expect(answers.size).toBe(scenarios.length);
  });
});

describe('publishing', () => {
  it('keeps drafts out of the published set', () => {
    const published = publishedScenarios('en').map((s) => s.slug);
    for (const s of scenarios) {
      expect(published.includes(s.slug), s.slug).toBe(!s.draft);
    }
  });

  it('points every published page at its own social card', () => {
    // A shared link falling back to the generic card is a wasted preview —
    // adding a scenario means adding a card to scripts/build-og-images.mjs.
    for (const s of publishedScenarios('en')) {
      expect(s.ogImage, s.slug).toBe(s.slug);
    }
  });
});
