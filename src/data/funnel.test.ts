import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { publishedScenarios } from '@/content/scenarios';
import { DEFAULTS, estimate, getLanguage, recommend } from '@/lib/fsi';

import { listMerchants } from './merchants';

/**
 * The path from a content page to something that earns.
 *
 * Seventy-three content pages once linked to a course page zero times. The
 * only route to a merchant was /calculator → /results → /courses → /go, four
 * clicks, and nothing was watching — every affiliate-boundary test checked
 * that content pages had *no* `/go` links, which they correctly did not, and
 * none checked that a path existed at all.
 *
 * So these tests guard both directions: the boundary stays where CLAUDE.md
 * puts it, and the funnel does not silently disappear again.
 */

const read = (p: string) => readFileSync(join(process.cwd(), p), 'utf8');

describe('content pages reach a course page', () => {
  it('renders course links on scenario pages', () => {
    // The component is what puts them there; if it stops being rendered the
    // funnel is four clicks again and nothing else would notice.
    const route = read('src/routes/how-long-to-learn.$language.tsx');
    expect(route).toContain('<CourseOptions');
  });

  it('renders decision links on the ranking pages', () => {
    // The largest traffic cluster on the site — 90,000/mo per docs/KEYWORDS.md.
    const component = read('src/components/difficulty-ranking.tsx');
    expect(component).toMatch(/href="\/courses"/);
    expect(component).toMatch(/href="\/compare"/);
  });

  it('produces at least one match for every modelled scenario language', () => {
    // A scenario page whose language matches nothing renders an empty block.
    for (const s of publishedScenarios()) {
      const language = getLanguage(s.languageCode);
      if (!language) continue; // unmodelled pages have no merchants by design
      const input = {
        languageCode: s.languageCode,
        knownLanguageCodes: [],
        targetLevel: DEFAULTS.targetLevel,
        method: DEFAULTS.method,
        minutesPerDay: DEFAULTS.minutesPerDay,
        daysPerWeek: DEFAULTS.daysPerWeek,
      };
      const { recommendations } = recommend(input, estimate(input));
      expect(recommendations.length, s.slug).toBeGreaterThan(0);
      // The zero-commission guarantee has to survive this entry point too.
      expect(
        recommendations.some((r) => r.free),
        `${s.slug} shows no free option`
      ).toBe(true);
    }
  });
});

/**
 * Comments in these files quote the rule they are obeying, so a naive search
 * finds the string in prose that exists precisely to say it is forbidden.
 * The same trap caught the legal-page residue check.
 */
function withoutComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
}

describe('the affiliate boundary is unchanged', () => {
  it('keeps /go out of the components content pages render', () => {
    for (const file of [
      'src/components/course-options.tsx',
      'src/components/difficulty-ranking.tsx',
      'src/components/merchant-analysis.tsx',
    ]) {
      // merchant-analysis renders on /courses/*, which is allowed to carry an
      // outbound link — but that link belongs to the route, not to this
      // component, so none of these may build one.
      expect(
        withoutComments(read(file)),
        `${file} contains an affiliate link`
      ).not.toMatch(/["'`]\/go\//);
    }
  });
});

describe('course pages are worth landing on', () => {
  it('says something specific about every merchant', () => {
    // These were 115 words. They are the only pages that can earn and they
    // get almost no search traffic (docs/KEYWORDS.md), so thin plus
    // unreachable was the worst combination available.
    for (const m of listMerchants()) {
      expect(m.bestFor.length, `${m.slug} bestFor`).toBeGreaterThan(40);
      expect(m.notFor.length, `${m.slug} notFor`).toBeGreaterThanOrEqual(2);
    }
  });

  it('can compute an hours table for every merchant', () => {
    // MerchantAnalysis renders one. A merchant whose method or ceiling breaks
    // the model would render a page with an empty table and no explanation.
    for (const m of listMerchants()) {
      const at = estimate({
        languageCode: 'es',
        knownLanguageCodes: [],
        targetLevel: m.supportsUpTo,
        method: m.methods[0],
        minutesPerDay: 60,
        daysPerWeek: 5,
      });
      expect(at.totalHours, `${m.slug}`).toBeGreaterThan(0);
    }
  });
});
