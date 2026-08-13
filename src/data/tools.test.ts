import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { listScenarios } from '@/content/scenarios';

import { TOOLS, liveTools, toolHref, upcomingTools } from './tools';

/**
 * The registry's job is to stop the tools becoming the thing they exist
 * instead of: thirty near-identical calculator pages. These tests enforce the
 * bar rather than trusting it, because "one more calculator" is always the
 * easiest page to add and always the one that dilutes the rest.
 */

describe('tool registry integrity', () => {
  it('has no duplicate slugs', () => {
    const slugs = TOOLS.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('makes every tool justify its existence in writing', () => {
    // If `distinctBecause` is hard to write, the tool is a duplicate. The
    // length floor is crude and catches the failure mode it is aimed at:
    // pasting "it is different" to get past the check.
    for (const t of TOOLS) {
      expect(t.distinctBecause.length, `${t.slug}`).toBeGreaterThan(60);
      expect(t.intent.length, `${t.slug}`).toBeGreaterThan(40);
      expect(t.question, `${t.slug}`).toMatch(/\?$/);
    }
  });

  it('does not answer the same question twice', () => {
    const questions = TOOLS.map((t) => t.question.toLowerCase());
    expect(new Set(questions).size).toBe(questions.length);
    const summaries = TOOLS.map((t) => t.summary);
    expect(new Set(summaries).size).toBe(summaries.length);
  });

  it('says what a blocked tool is blocked on', () => {
    // "Blocked" with no reason rots into "forgotten".
    for (const t of TOOLS.filter((x) => x.status === 'blocked')) {
      expect(t.blockedOn, `${t.slug}`).toBeDefined();
      expect(t.blockedOn!.length, `${t.slug}`).toBeGreaterThan(40);
    }
    for (const t of TOOLS.filter((x) => x.status !== 'blocked')) {
      expect(t.blockedOn, `${t.slug} is not blocked`).toBeUndefined();
    }
  });

  it('has no per-language tool', () => {
    // The specific bulk pattern CLAUDE.md forbids. A tool named after one
    // language is thirty pages waiting to happen.
    const LANGUAGES = /\b(spanish|french|german|japanese|korean|chinese|mandarin|italian|russian|arabic|portuguese|dutch|greek|latin)\b/i;
    for (const t of TOOLS) {
      expect(t.slug, `${t.slug} is language-specific`).not.toMatch(LANGUAGES);
      expect(t.name, `${t.name} is language-specific`).not.toMatch(LANGUAGES);
    }
  });
});

describe('live tools have routes', () => {
  const routeFor = (href: string) =>
    href === '/calculator'
      ? 'src/routes/calculator.tsx'
      : `src/routes/tools.${href.replace('/tools/', '')}.tsx`;

  it('ships a route file for every live tool', () => {
    // `liveTools()` drives the nav, the footer and the sitemap. A tool marked
    // live without a route is a 404 submitted to Google.
    for (const t of liveTools()) {
      const path = join(process.cwd(), routeFor(toolHref(t)));
      expect(() => readFileSync(path, 'utf8'), `${t.slug} has no route`).not.toThrow();
    }
  });

  it('keeps unbuilt tools out of anything that links or submits', () => {
    for (const t of upcomingTools()) {
      expect(liveTools()).not.toContain(t);
    }
  });

  it('keeps every tool free of affiliate links', () => {
    // Same rule as /calculator: these are the pages that can be posted to
    // Reddit, and one tracked link is the difference between a tool and an
    // ad. See CLAUDE.md.
    for (const t of liveTools()) {
      const href = toolHref(t);
      const src = readFileSync(join(process.cwd(), routeFor(href)), 'utf8');
      expect(src, `${t.slug} links to /go`).not.toMatch(/["'`]\/go\//);
    }
  });
});

describe('tool pages are worth landing on', () => {
  // These were 200-280 words: a form and one sentence, on the pages that ARE
  // the product, next to 1,900-word scenario pages. Depth here is not padding
  // — a tool that cannot explain its own arithmetic is asking to be trusted.
  //
  // /calculator is held to the same bar. It was the thinnest of the lot at 277
  // words while the sub-tools it feeds ran to 900, and it is the page that
  // gets posted to communities, so it is the one most likely to be read by
  // somebody deciding whether to trust any of this.
  it('explains its own arithmetic', () => {
    for (const t of liveTools()) {
      expect(t.howItWorks?.length, `${t.slug} has no howItWorks`).toBeGreaterThan(0);
      for (const p of t.howItWorks!) {
        expect(p.length, `${t.slug} howItWorks paragraph too short`).toBeGreaterThan(120);
      }
    }
  });

  it('names what it refuses to answer', () => {
    // Every tool here declines something, and that is the most useful thing
    // each of them does. A tool with no refusal is one that always returns a
    // number, which is the thing this site exists to argue against.
    for (const t of liveTools()) {
      expect(t.refusal, `${t.slug} names no refusal`).toBeDefined();
      expect(t.refusal!.body.length, `${t.slug} refusal too short`).toBeGreaterThan(100);
    }
  });

  it('carries at least three questions, none shared with another tool', () => {
    const seen = new Map<string, string>();
    for (const t of liveTools()) {
      expect(t.faqs?.length, `${t.slug} FAQ`).toBeGreaterThanOrEqual(3);
      for (const f of t.faqs!) {
        expect(f.answer.length, `${t.slug}: "${f.question}"`).toBeGreaterThan(150);
        const prev = seen.get(f.question);
        expect(prev, `${t.slug} repeats a question from ${prev}`).toBeUndefined();
        seen.set(f.question, t.slug);
      }
    }
  });

  it('does not repeat a scenario page question', () => {
    // Tool FAQs and scenario FAQs both feed FAQPage markup. Two pages
    // answering the same question in the same schema compete with each other.
    const scenarioQuestions = new Set(
      listScenarios('en').flatMap((s) => s.faqs.map((f) => f.question))
    );
    for (const t of liveTools()) {
      for (const f of t.faqs ?? []) {
        expect(
          scenarioQuestions.has(f.question),
          `${t.slug}: "${f.question}" duplicates a scenario page`
        ).toBe(false);
      }
    }
  });
});
