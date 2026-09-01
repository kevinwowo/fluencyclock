import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { LANGUAGES, estimate, getLanguage } from '@/lib/fsi';
import type { CefrLevel, EstimateInput, StudyMethod } from '@/lib/fsi/types';

import { SCENARIO_SLUGS, listScenarios } from './index';

/**
 * Every scenario page ends with a "What each level actually costs" table whose
 * figures are typed by hand into the MDX. They are the most quotable numbers on
 * the site and the ones a reader is most likely to check against the
 * calculator — and nothing connected them to the model that produces it.
 *
 * That is a slow-motion version of M-007: a change to a method factor or a
 * level factor would move the calculator and leave a dozen published pages
 * asserting the old number, with every test still green.
 *
 * This recomputes each row from the model and fails if the page has drifted.
 *
 * 3% tolerance because the pages round to readable figures ("around 550
 * hours"), not because the model is approximate. A real factor change moves
 * these by far more than 3%.
 */

const dir = join(process.cwd(), 'src/content/scenarios');

/**
 * The method labels used in the tables, mapped to the inputs that reproduce
 * them. An unmapped label fails rather than skipping — a new label that nobody
 * mapped is exactly the row that would go unchecked.
 */
const METHODS: Record<string, Pick<EstimateInput, 'method' | 'minutesPerDay' | 'daysPerWeek'>> = {
  'App, 20 min/day': {
    method: 'app-only' satisfies StudyMethod,
    minutesPerDay: 20,
    daysPerWeek: 7,
  },
  'Tutor, 1 hr/day, 5 days': {
    method: 'tutor' satisfies StudyMethod,
    minutesPerDay: 60,
    daysPerWeek: 5,
  },
  'Self-study, 1 hr/day, 5 days': {
    method: 'structured-self-study' satisfies StudyMethod,
    minutesPerDay: 60,
    daysPerWeek: 5,
  },
  'Intensive class, FSI-style': {
    method: 'intensive-class' satisfies StudyMethod,
    minutesPerDay: 300,
    daysPerWeek: 5,
  },
};

/** `| A2 — simple everyday exchanges | App, 20 min/day | around 550 hours, … |` */
const ROW = /^\|\s*([ABC][12])\b[^|]*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/gm;

const scenarioSources = new Map<string, string>(
  SCENARIO_SLUGS.map((slug) => [
    slug,
    readFileSync(join(dir, `${slug}.en.mdx`), 'utf8'),
  ])
);

describe('published hour figures match the model', () => {
  for (const slug of SCENARIO_SLUGS) {
    const src = readFileSync(join(dir, `${slug}.en.mdx`), 'utf8');
    const languageCode = src.match(/languageCode:\s*'([^']+)'/)?.[1];
    const rows = [...src.matchAll(ROW)];

    if (!rows.length) {
      it(`${slug} has no cost table only because it has no baseline`, () => {
        expect(src, `${slug} lost its cost table`).toMatch(/unmodelled:\s*true/);
      });
      continue;
    }

    for (const [, level, label, cell] of rows) {
      it(`${slug} — ${level}, ${label.trim()}`, () => {
        const config = METHODS[label.trim()];
        expect(config, `unmapped method label "${label.trim()}"`).toBeDefined();
        expect(languageCode, `${slug} has no languageCode`).toBeDefined();

        const claimed = cell.match(/([\d,]+)\s*hours/);
        expect(claimed, `no hour figure in "${cell.trim()}"`).toBeTruthy();
        const published = Number(claimed![1].replace(/,/g, ''));

        const actual = estimate({
          languageCode: languageCode!,
          knownLanguageCodes: [],
          targetLevel: level as CefrLevel,
          ...config,
        }).totalHours;

        const drift = Math.abs(published - actual) / actual;
        expect(
          drift,
          `page says ${published}h, model says ${Math.round(actual)}h — ${(drift * 100).toFixed(1)}% off`
        ).toBeLessThan(0.03);
      });
    }
  }
});

describe('current NFATC model copy stays aligned with model v2', () => {
  const scenarios = listScenarios('en');
  const modelled = scenarios.filter((scenario) => !scenario.unmodelled);

  it('maps all 30 modelled scenario pages to the 31-language registry, with Malay as the sole editorial omission', () => {
    // LANGUAGES has 31 current NFATC entries. There are deliberately only 30
    // handwritten scenario pages: Malay is omitted because it would duplicate
    // the Indonesian search intent. Adding a second omission should fail here.
    expect(LANGUAGES, 'model v2 language registry changed').toHaveLength(31);
    expect(modelled, 'modelled scenario count changed').toHaveLength(30);

    const scenarioCodes = modelled
      .map((scenario) => scenario.languageCode)
      .sort();
    const expectedCodes = LANGUAGES.filter(
      (language) => language.code !== 'ms'
    )
      .map((language) => language.code)
      .sort();

    expect(scenarioCodes).toEqual(expectedCodes);
  });

  it('names each modelled page baseline exactly as LANGUAGES defines it', () => {
    for (const scenario of modelled) {
      const language = getLanguage(scenario.languageCode);
      expect(language, scenario.slug).toBeDefined();

      // Permit either 1012 or editorial 1,012 formatting, but require the
      // number to be identified as class hours rather than merely appearing
      // coincidentally in a derived method-table row.
      const formattedHours = language!.baselineHours
        .toLocaleString('en-US')
        .replaceAll(',', ',?');
      const baselineClaim = new RegExp(
        `\\b${formattedHours}\\s+class(?:room)?(?:-| )hours?\\b`,
        'i'
      );

      expect(
        scenarioSources.get(scenario.slug),
        `${scenario.slug} does not state its ${language!.baselineHours} class-hour baseline`
      ).toMatch(baselineClaim);
    }
  });

  it('keeps Tagalog explicitly outside the current model', () => {
    expect(getLanguage('tl')).toBeUndefined();
    expect(
      scenarios.find((scenario) => scenario.slug === 'tagalog')
    ).toMatchObject({
      languageCode: 'tl',
      unmodelled: true,
    });
  });

  it('rejects legacy endpoint labels only in current modelled scenarios', () => {
    // Scope this guard to current-facing modelled scenario pages. Historical
    // reconciliation posts intentionally quote old S-3/R-3 and legacy
    // "professional working proficiency" labels and must remain publishable.
    const legacyEndpoint =
      /\bprofessional(?: working)? proficiency\b|\bS(?:peaking)?[- ]?3\s*(?:\/|\+|and)\s*R(?:eading)?[- ]?3\b/i;

    for (const scenario of modelled) {
      expect(
        scenarioSources.get(scenario.slug),
        `${scenario.slug} presents a legacy endpoint as current copy`
      ).not.toMatch(legacyEndpoint);
    }
  });
});
