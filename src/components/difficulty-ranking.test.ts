import { describe, expect, it } from 'vitest';

import { RANKINGS, buildRankingRows } from './difficulty-ranking';

const entries = Object.entries(RANKINGS);

describe('the two rankings are separate pages, not two phrasings', () => {
  it('never asks the same question twice', () => {
    // docs/KEYWORDS.md: two pages earn separate URLs when they answer
    // different questions. If these two shared a question, one of them would
    // be a template of the other and both would cannibalise.
    const seen = new Map<string, string>();
    for (const [key, config] of entries) {
      for (const caveat of config.caveats) {
        const previous = seen.get(caveat.question);
        expect(
          previous,
          `"${caveat.question}" appears on both ${previous} and ${key}`
        ).toBeUndefined();
        seen.set(caveat.question, key);
      }
    }
  });

  it('writes distinct copy for each', () => {
    const [a, b] = entries.map(([, c]) => c);
    expect(a.lede).not.toBe(b.lede);
    expect(a.h1).not.toBe(b.h1);
    expect(a.description).not.toBe(b.description);
    expect(a.slug).not.toBe(b.slug);
  });

  it('gives each a slug matching the query it targets', () => {
    expect(RANKINGS.hardest.slug).toBe('hardest-languages-to-learn');
    expect(RANKINGS.easiest.slug).toBe('easiest-languages-to-learn');
  });

  it('answers enough questions to justify FAQ markup', () => {
    for (const [key, config] of entries) {
      expect(config.caveats.length, key).toBeGreaterThanOrEqual(4);
      for (const c of config.caveats) {
        expect(c.answer.length, `${key}: ${c.question}`).toBeGreaterThan(120);
      }
    }
  });
});

describe('buildRankingRows', () => {
  it('orders hardest first and easiest first respectively', () => {
    const hardest = buildRankingRows(RANKINGS.hardest, 'en');
    const easiest = buildRankingRows(RANKINGS.easiest, 'en');

    expect(hardest[0].hours).toBeGreaterThan(hardest.at(-1)!.hours);
    expect(easiest[0].hours).toBeLessThan(easiest.at(-1)!.hours);
    expect(hardest[0].hours).toBe(easiest.at(-1)!.hours);
  });

  it('covers every modelled language, not just the written-up ones', () => {
    // The ranking is the one place the full catalogue shows up — a table of
    // six would be a worse answer than the listicles it competes with.
    const rows = buildRankingRows(RANKINGS.hardest, 'en');
    expect(rows.length).toBeGreaterThan(25);
  });

  it('links the languages that have a write-up and leaves the rest plain', () => {
    const rows = buildRankingRows(RANKINGS.hardest, 'en');
    const linked = rows.filter((r) => r.scenario);
    expect(linked.length).toBeGreaterThan(0);
    for (const row of linked) {
      expect(row.scenario, row.code).toMatch(/^[a-z-]+$/);
    }
    // A row without a write-up must not fabricate a link target.
    for (const row of rows.filter((r) => !r.scenario)) {
      expect(row.scenario, row.code).toBeNull();
    }
  });

  it('is deterministic', () => {
    const a = buildRankingRows(RANKINGS.hardest, 'en').map((r) => r.code);
    const b = buildRankingRows(RANKINGS.hardest, 'en').map((r) => r.code);
    expect(a).toEqual(b);
  });
});

describe('the hardest ranking states its answer in numbers the model agrees with', () => {
  // The lede and description name the tied languages and their hours in
  // prose, because that is what a searcher reads first. Prose does not update
  // itself when the model does, so this holds it to buildRankingRows.
  const rows = buildRankingRows(RANKINGS.hardest, 'en');
  const top = rows[0].hours;
  const tied = rows.filter((r) => r.hours === top);
  const spanish = rows.find((r) => r.code === 'es')!;
  const fmt = (n: number) => n.toLocaleString('en-US');

  it('names exactly the languages tied at the top', () => {
    expect(tied).toHaveLength(5);
    for (const word of ['Arabic', 'Cantonese', 'Japanese', 'Korean', 'Mandarin']) {
      expect(tied.some((r) => r.name.includes(word)), word).toBe(true);
      expect(RANKINGS.hardest.lede, word).toContain(word);
    }
  });

  it('quotes the top figure and the Spanish comparison as the model has them', () => {
    expect(RANKINGS.hardest.lede).toContain(`${fmt(top)} class hours`);
    expect(RANKINGS.hardest.description).toContain(`${fmt(top)} class hours`);
    expect(RANKINGS.hardest.lede).toContain(`Spanish's ${fmt(spanish.hours)}`);
    expect(top / spanish.hours).toBeGreaterThan(3);
  });

  it('fits the title and description in what a search result shows', () => {
    expect(RANKINGS.hardest.title.length).toBeLessThanOrEqual(60);
    expect(RANKINGS.hardest.description.length).toBeLessThanOrEqual(155);
  });
});

