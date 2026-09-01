import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { SCENARIO_SLUGS } from '@/content/scenarios';
import {
  CEFR_LEVELS,
  FSI_MODEL,
  TARGET_LEVEL_FACTOR,
  getLanguage,
} from '@/lib/fsi';

import {
  LEVEL_PAGE_SLUGS,
  listLevelPages,
  publishedLevelPages,
  resolveLevelPage,
} from './index';

/**
 * Level pages answer "what are the Spanish proficiency levels". The scenario
 * pages answer "how long does it take to learn Spanish". Keeping those two
 * apart is the whole risk here: they both talk about hours, and if they ever
 * converge they cannibalise each other and both rank worse.
 *
 * The other risk is staleness. The hours in the prose are worked from the
 * model, so a change to a baseline or to a level factor silently makes the
 * page wrong. Scenario pages already learned this — see tables.test.ts — and
 * the same guard applies here.
 */

const dir = join(process.cwd(), 'src/content/levels');
const pages = listLevelPages('en');
const sourceOf = (slug: string) =>
  readFileSync(join(dir, `${slug}.en.mdx`), 'utf8');

describe('level page registry', () => {
  it('registers every page file, and every registered page has a file', () => {
    // Both directions, from different sources of truth. A file nobody
    // registered is invisible to the router and the sitemap at once.
    const onDisk = readdirSync(dir)
      .filter((f) => f.endsWith('.en.mdx'))
      .map((f) => f.replace(/\.en\.mdx$/, ''))
      .sort();

    expect(onDisk, 'a level page file is not in LEVEL_PAGE_SLUGS').toEqual(
      [...LEVEL_PAGE_SLUGS].sort()
    );
  });

  it('states draft explicitly on every page', () => {
    // Same reasoning as the blog: MDX exports are not checked against the
    // meta type, so omitting the line compiles clean and publishes the page
    // without anyone having read it. Forgetting to publish is visible;
    // forgetting to withhold is not.
    for (const p of pages) {
      expect(sourceOf(p.slug), `${p.slug} does not state draft`).toMatch(
        /^\s*draft:\s*(true|false),/m
      );
    }
  });

  it('ties every page to a language the model knows', () => {
    // Unlike scenario pages there is no unmodelled variant here: a levels
    // table with no baseline hours would have nothing on it.
    for (const p of pages) {
      expect(getLanguage(p.languageCode), `${p.slug}: unknown language`).toBeDefined();
    }
  });

  it('writes a distinct title and description per page', () => {
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
  });

  it('gives every draft a compact search title and description', () => {
    for (const p of pages.filter((page) => page.draft)) {
      expect(p.seo_title, `${p.slug} has no seo_title`).toBeTruthy();
      expect(p.seo_description, `${p.slug} has no seo_description`).toBeTruthy();
      expect(`${p.seo_title} | FluencyClock`.length).toBeLessThanOrEqual(70);
      expect(p.seo_description!.length).toBeLessThanOrEqual(160);
    }
  });

  it('reports the locale of the MDX actually resolved after fallback', () => {
    expect(resolveLevelPage('spanish', 'zh')?.locale).toBe('en');
    expect(resolveLevelPage('spanish', 'en')?.locale).toBe('en');
  });
});

describe('level pages do not become scenario pages', () => {
  it('does not title itself as a duration question', () => {
    for (const p of pages) {
      expect(
        p.title.toLowerCase(),
        `${p.slug} is really a scenario page`
      ).not.toMatch(/^how long (does it take )?to learn /);
    }
  });

  it('links to the scenario page rather than restating the method breakdown', () => {
    // The method comparison belongs to the scenario page. This page should
    // point at it, not reproduce it.
    for (const p of pages) {
      if (!SCENARIO_SLUGS.includes(p.slug as (typeof SCENARIO_SLUGS)[number])) continue;
      expect(
        sourceOf(p.slug),
        `${p.slug} does not link to its scenario page`
      ).toContain(`/how-long-to-learn/${p.slug}`);
    }
  });

  it('links back into the site more than once', () => {
    for (const p of pages) {
      const links = sourceOf(p.slug).match(/\]\((\/[a-z][^)]*)\)/g) ?? [];
      expect(links.length, `${p.slug} links nowhere internally`).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('the hours in the meta match the model', () => {
  /**
   * Scoped to `shortAnswer` and the FAQs on purpose, not to the whole file.
   *
   * Those two fields are the ones that get lifted — into the FAQ schema, into
   * an AI overview, into a search snippet — so a stale figure there is
   * repeated with our name on it. The body deliberately quotes *other
   * people's* numbers ("A1 at 100-150 hours, B1 at 400") in order to argue
   * with them, and a rule that every hour figure on the page must be ours
   * would forbid the argument the page exists to make.
   */
  const allowed = (languageCode: string) => {
    const language = getLanguage(languageCode)!;
    const cumulative = CEFR_LEVELS.map((l) =>
      Math.round(language.baselineHours * TARGET_LEVEL_FACTOR[l])
    );
    const gaps = cumulative.flatMap((a, i) =>
      cumulative.slice(i + 1).map((b) => b - a)
    );
    return new Set([
      FSI_MODEL.weeklySchedule.classHours,
      FSI_MODEL.weeklySchedule.selfStudyHours,
      language.baselineHours,
      ...cumulative,
      ...gaps,
    ]);
  };

  it('quotes only figures the model still produces', () => {
    for (const p of pages) {
      const ok = allowed(p.languageCode);
      const text = [p.shortAnswer, ...p.faqs.map((f) => f.answer)].join(' ');
      const figures = [...text.matchAll(/(\d{2,4})[\s-]hours?\b/gi)].map((m) =>
        Number(m[1])
      );
      expect(figures.length, `${p.slug}: meta names no hour figure at all`).toBeGreaterThan(0);
      for (const f of figures) {
        expect(
          ok.has(f),
          `${p.slug}: meta says ${f} hours, which the model no longer produces — ` +
            `current values are ${[...ok].sort((a, b) => a - b).join(', ')}`
        ).toBe(true);
      }
    }
  });

  it('states the FSI baseline it starts from', () => {
    for (const p of pages) {
      const language = getLanguage(p.languageCode)!;
      expect(
        p.shortAnswer,
        `${p.slug} short answer never states the current ${language.baselineHours}-hour baseline`
      ).toContain(String(language.baselineHours));
    }
  });
});

describe('the affiliate boundary', () => {
  it('keeps /go out of level pages and their route', () => {
    for (const p of pages) {
      expect(sourceOf(p.slug), `${p.slug} contains an affiliate link`).not.toMatch(
        /\/go\//
      );
    }
    const route = readFileSync(
      join(process.cwd(), 'src/routes/language-levels.$language.tsx'),
      'utf8'
    );
    expect(route).not.toMatch(/["'`]\/go\//);
  });

  it('marks a draft visibly, not only with noindex', () => {
    // A reviewer reads the page, not the response headers. The blog route
    // carries the same banner for the same reason.
    const route = readFileSync(
      join(process.cwd(), 'src/routes/language-levels.$language.tsx'),
      'utf8'
    );
    expect(route).toMatch(/meta\.draft[\s\S]{0,300}Draft/);
  });

  it('uses the resolved content locale for canonical and Article language', () => {
    const route = readFileSync(
      join(process.cwd(), 'src/routes/language-levels.$language.tsx'),
      'utf8'
    );
    expect(route).toContain('url: canonicalUrl(path, resolved.locale)');
    expect(route).toContain('inLanguage: contentLocale');
  });

  it('keeps drafts out of the published set', () => {
    const published = publishedLevelPages('en').map((p) => p.slug);
    for (const p of pages) {
      expect(published.includes(p.slug), p.slug).toBe(!p.draft);
    }
  });
});

describe('FAQ hygiene', () => {
  it('asks each question once across all level pages', () => {
    const all = pages.flatMap((p) => p.faqs.map((f) => f.question));
    expect(new Set(all).size, 'a FAQ question is duplicated').toBe(all.length);
  });

  it('gives every page a social card of its own', () => {
    for (const p of pages) {
      expect(p.ogImage, `${p.slug} has no card`).toBeTruthy();
      expect(
        () => readFileSync(join(process.cwd(), 'public/og', `${p.ogImage}.jpg`)),
        `${p.slug}: add it to scripts/build-og-images.mjs and re-run`
      ).not.toThrow();
    }
  });
});
