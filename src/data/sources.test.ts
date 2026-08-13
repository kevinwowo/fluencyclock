import { describe, expect, it } from 'vitest';

import {
  BASELINE_SOURCE_IDS,
  MODEL_SOURCE_IDS,
  SOURCES,
  listSources,
} from './sources';

const all = Object.values(SOURCES);

describe('source registry integrity', () => {
  it('keys every source by its own id', () => {
    for (const [key, source] of Object.entries(SOURCES)) {
      expect(source.id, key).toBe(key);
    }
  });

  it('uses https for every citation unless the host offers none', () => {
    // An http citation on an https page is a downgrade on the one part of the
    // site that is about trustworthiness. The exception exists because some
    // primary documents live on hosts that never got TLS, and dropping the
    // primary source is worse than linking it — but it has to be declared and
    // explained, never silent.
    for (const s of all) {
      if (s.httpOnlyBecause) {
        expect(s.url, s.id).toMatch(/^http:\/\//);
        expect(s.httpOnlyBecause.length, s.id).toBeGreaterThan(60);
        continue;
      }
      expect(s.url, s.id).toMatch(/^https:\/\//);
    }
  });

  it('records when each URL was last confirmed live', () => {
    for (const s of all) {
      expect(s.verifiedAt, s.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('says what each source actually supports', () => {
    // A link list without this is decoration. The claim each source backs is
    // the part a reader can check.
    for (const s of all) {
      expect(s.supports.length, s.id).toBeGreaterThan(60);
      expect(s.publisher.length, s.id).toBeGreaterThan(2);
    }
  });

  it('never cites the same URL twice under different ids', () => {
    const urls = all.map((s) => s.url);
    expect(new Set(urls).size).toBe(urls.length);
  });
});

describe('source groups', () => {
  it('resolves every id in the published groups', () => {
    for (const [name, ids] of [
      ['BASELINE', BASELINE_SOURCE_IDS],
      ['MODEL', MODEL_SOURCE_IDS],
    ] as const) {
      expect(listSources(ids as string[]).length, name).toBe(ids.length);
    }
  });

  it('drops unknown ids rather than rendering a broken entry', () => {
    expect(listSources(['fsi', 'does-not-exist'])).toHaveLength(1);
  });

  it('always cites FSI wherever an hour figure is quoted', () => {
    // Every page that shows a baseline number leans on this one source. If it
    // ever falls out of the baseline group, pages would quote FSI's figures
    // while citing nothing.
    expect(BASELINE_SOURCE_IDS).toContain('fsi');
    expect(MODEL_SOURCE_IDS).toContain('fsi');
  });

  it('cites the disputes, not only the agreements', () => {
    // The ILR and HSK entries exist to document where no official answer
    // exists. Dropping them would leave the disputed mappings unsourced,
    // which is the failure this site is built to argue against.
    expect(MODEL_SOURCE_IDS).toContain('ilr');
    expect(MODEL_SOURCE_IDS).toContain('hsk');
  });
});
