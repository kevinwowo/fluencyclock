import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { SCENARIO_SLUGS } from '@/content/scenarios';
import { postSourceIds } from '@/data/sources';

import {
  BLOG_POST_SLUGS,
  getLocalPosts,
  formatPostDate,
  publishedPosts,
  resolveLocalPost,
} from './index';
import { relatedPosts, relatedSlugs } from './related';

/**
 * The brief for these posts is narrow on purpose (docs/CONTENT-PLAN.md): each
 * one traces a widely repeated number to its source, or shows that it has
 * none. The narrowness is what stops the blog turning into a second pile of
 * "how long does X take" pages competing with the fourteen that already exist.
 *
 * These tests enforce the parts of that brief a machine can check. The part it
 * cannot check — whether the tracing is any good — is why the plan says a
 * person reviews each one.
 */

const dir = join(process.cwd(), 'src/content/posts');
const posts = getLocalPosts('en');
const sourceOf = (slug: string) =>
  readFileSync(join(dir, `${slug}.en.mdx`), 'utf8');
const RELEASE_2026_09_01_SLUGS = [
  'bilingualism-and-dementia',
  'cantonese-six-or-nine-tones',
  'character-counts-two-official-lists',
  'critical-period-is-not-a-cliff',
  'ebbinghaus-measured-savings',
  'how-many-languages-there-are',
  'hsk-levels-changed-underneath',
  'jlpt-nine-hundred-hours',
  'native-vocabulary-counting-methods',
  'spanish-speaker-counts',
  'supermemo-ninety-percent-is-a-setting',
  'thousand-hour-fluency-claim',
] as const;

describe('post registry integrity', () => {
  it('loads every registered slug', () => {
    expect(posts.map((p) => p.slug).sort()).toEqual([...BLOG_POST_SLUGS].sort());
  });

  it('registers every post file, and every registered post has a file', () => {
    // The check above cannot fail: `posts` is built by mapping over
    // BLOG_POST_SLUGS, so it compares the registry with itself. A new .mdx
    // file that nobody registered was invisible to the router, the sitemap
    // and this suite at once — written, committed, green, and unreachable.
    //
    // This reads the directory instead, so the two directions are compared
    // against different sources of truth.
    const onDisk = readdirSync(dir)
      .filter((f) => f.endsWith('.en.mdx'))
      .map((f) => f.replace(/\.en\.mdx$/, ''))
      .sort();

    expect(onDisk, 'a post file is not in BLOG_POST_SLUGS').toEqual(
      [...BLOG_POST_SLUGS].sort()
    );
  });

  it('states draft explicitly on every post', () => {
    // `draft` is required on the TypeScript type, but MDX exports are not
    // checked against it — removing the line from a post compiles clean. So
    // the guard has to read the source.
    //
    // It matters because the omission is silent and one-directional: a post
    // with no `draft` line is published the moment it is registered, skipping
    // the human review gate that the whole blog brief rests on. Forgetting to
    // publish is visible; forgetting to withhold is not.
    for (const p of posts) {
      expect(sourceOf(p.slug), `${p.slug} does not state draft`).toMatch(
        /^\s*draft:\s*(true|false),/m
      );
    }
  });

  it('dates and attributes every post', () => {
    for (const p of posts) {
      expect(p.createdAt, p.slug).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(p.updatedAt, p.slug).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(new Date(p.updatedAt).getTime(), p.slug).toBeGreaterThanOrEqual(
        new Date(p.createdAt).getTime()
      );
      expect(p.authorName, `${p.slug} has no byline`).toBeTruthy();
    }
  });

  it('keeps date-only frontmatter on the intended calendar day', () => {
    expect(formatPostDate('2026-09-01T00:00:00.000Z', 'en')).toBe(
      'Sep 1, 2026'
    );
  });

  it('records substantive revisions separately from publication dates', () => {
    const revised = posts.find((post) => post.slug === 'fsi-600-hours-misquoted');
    const unchanged = posts.find((post) => post.slug === 'hsk-cefr-dispute');

    expect(revised?.createdAt.startsWith('2026-08-08')).toBe(true);
    expect(revised?.updatedAt.startsWith('2026-09-01')).toBe(true);
    expect(unchanged?.updatedAt).toBe(unchanged?.createdAt);
  });

  it('writes a distinct title and description per post', () => {
    expect(new Set(posts.map((p) => p.title)).size).toBe(posts.length);
    expect(new Set(posts.map((p) => p.description)).size).toBe(posts.length);
  });

  it('gives every draft a compact search title and description without shortening its H1', () => {
    for (const p of posts.filter((post) => post.draft)) {
      expect(p.seoTitle, `${p.slug} has no seo_title`).toBeTruthy();
      expect(p.seoDescription, `${p.slug} has no seo_description`).toBeTruthy();
      expect(
        `${p.seoTitle} | FluencyClock`.length,
        `${p.slug} search title is too long`
      ).toBeLessThanOrEqual(70);
      expect(
        p.seoDescription!.length,
        `${p.slug} search description is too long`
      ).toBeLessThanOrEqual(160);
    }
  });

  it('reports the locale of the MDX actually resolved after fallback', () => {
    expect(resolveLocalPost('cantonese-six-or-nine-tones', 'zh')?.locale).toBe(
      'en'
    );
    expect(resolveLocalPost('cantonese-six-or-nine-tones', 'en')?.locale).toBe(
      'en'
    );
  });
});

describe('the review gate', () => {
  it('publishes the user-approved 2026-09-01 release with compact search metadata', () => {
    for (const slug of RELEASE_2026_09_01_SLUGS) {
      const post = posts.find((candidate) => candidate.slug === slug);
      expect(post, `${slug} is missing from the post registry`).toBeDefined();
      expect(post!.draft, `${slug} is still a draft`).toBe(false);
      expect(post!.createdAt.startsWith('2026-09-01'), slug).toBe(true);
      expect(post!.seoTitle, `${slug} has no seo_title`).toBeTruthy();
      expect(post!.seoDescription, `${slug} has no seo_description`).toBeTruthy();
      expect(`${post!.seoTitle} | FluencyClock`.length, slug).toBeLessThanOrEqual(
        70
      );
      expect(post!.seoDescription!.length, slug).toBeLessThanOrEqual(160);
    }
  });

  it('keeps drafts out of the published set', () => {
    const published = publishedPosts('en').map((p) => p.slug);
    for (const p of posts) {
      expect(published.includes(p.slug), p.slug).toBe(!p.draft);
    }
  });

  it('noindexes drafts at the route level', () => {
    // Excluding a draft from the sitemap is not the same as keeping it out of
    // search: a link from anywhere is enough for it to be crawled.
    const route = readFileSync(
      join(process.cwd(), 'src/routes/blog/$slug.tsx'),
      'utf8'
    );
    expect(route).toMatch(/post\.draft[\s\S]{0,200}noindex/);
  });

  it('uses the resolved content locale for canonical and Article language', () => {
    const route = readFileSync(
      join(process.cwd(), 'src/routes/blog/$slug.tsx'),
      'utf8'
    );
    expect(route).toContain(
      'canonicalUrl(`/blog/${post.slug}`, post.contentLocale)'
    );
    expect(route).toContain('inLanguage: post.contentLocale');
    expect(route).toContain('dateModified: post.updatedAt');
  });
});

describe('editorial brief', () => {
  it('cites sources on every post', () => {
    // A post whose subject is other people's unsourced numbers cannot itself
    // be unsourced. This is the single most important check here.
    for (const p of posts) {
      const ids = postSourceIds(p.slug);
      expect(ids.length, `${p.slug} cites nothing`).toBeGreaterThanOrEqual(2);
    }
  });

  it('does not restate a scenario page', () => {
    // "How long does it take to learn Spanish" is a scenario page. A post
    // with that title would compete with it for the same query and both
    // would rank worse.
    for (const p of posts) {
      expect(
        p.title.toLowerCase(),
        `${p.slug} duplicates a scenario intent`
      ).not.toMatch(/^how long (does it take )?to learn /);
      for (const scenario of SCENARIO_SLUGS) {
        expect(
          p.title.toLowerCase(),
          `${p.slug} is really a ${scenario} page`
        ).not.toMatch(new RegExp(`how long.*\\b${scenario}\\b`));
      }
    }
  });

  it('links back into the site from every post', () => {
    // An article with no internal links is an orphan: it earns nothing for
    // the pages it should be feeding, and readers leave from it.
    for (const p of posts) {
      const body = sourceOf(p.slug);
      const links = body.match(/\]\((\/[a-z][^)]*)\)/g) ?? [];
      expect(links.length, `${p.slug} links nowhere internally`).toBeGreaterThanOrEqual(2);
    }
  });

  it('gives every post its own social card', () => {
    for (const p of posts) {
      expect(p.image, `${p.slug} has no card`).toBe(`/og/${p.slug}.jpg`);
      expect(() =>
        readFileSync(join(process.cwd(), 'public/og', `${p.slug}.jpg`))
      , `${p.slug}: add it to scripts/build-og-images.mjs and re-run`).not.toThrow();
    }
  });

  it('makes no guarantee about anyone learning anything', () => {
    // Same rule the legal pages are held to, and more likely to be broken
    // here — a post arguing against a myth is exactly where an overclaim in
    // the other direction slips in.
    for (const p of posts) {
      expect(sourceOf(p.slug), p.slug).not.toMatch(
        // Wider than it was. The old pattern caught `we guarantee` and
        // `guaranteed to reach`, and let `you are guaranteed fluency` and
        // `we promise you will master Spanish` straight through — the two
        // phrasings a marketing-flavoured sentence is most likely to take.
        // Verified against all thirty published posts with no false positive.
        /\b(we|you are|you will be)\s+(guarantee|guaranteed|promise|promised)\b|\bguarantee[sd]?\s+(you|that you|fluency|results|success)\b|\bpromise[sd]?\s+(you|that you|fluency)\b|\bguaranteed to (reach|learn|become|speak)\b/i
      );
    }
  });
});

describe('the internal link graph', () => {
  // Hand-written cross-links cannot work here: a post written first cannot
  // link forward to one written later, and at thirty posts eleven of them had
  // nothing pointing at them. Computed related-post links fix that, and this
  // checks the computation over *every* post rather than only the published
  // ones — otherwise the graph looks perfect while everything is a draft and
  // the orphans appear on launch day.
  const all = getLocalPosts('en');

  // These check `relatedSlugs`, which is the *rendered* list. Checking the
  // uncapped neighbour set is what let eight posts ship with nothing linking
  // to them: the graph had the property and the pages did not.
  it('leaves no post unreachable once everything is published', () => {
    const inbound = new Map<string, number>(all.map((p) => [p.slug, 0]));
    for (const p of all) {
      for (const slug of relatedSlugs(p.slug)) {
        inbound.set(slug, (inbound.get(slug) ?? 0) + 1);
      }
    }
    const orphans = [...inbound.entries()]
      .filter(([, n]) => n === 0)
      .map(([slug]) => slug);
    expect(orphans, `orphaned posts: ${orphans.join(', ')}`).toEqual([]);
  });

  it('never suggests a post as related to itself', () => {
    for (const p of all) {
      expect(relatedSlugs(p.slug)).not.toContain(p.slug);
    }
  });

  it('shows between one and five neighbours, never none', () => {
    // Three is the target. The coverage and connectivity passes push a couple
    // of posts to five, and that is the deliberate trade: a slightly longer
    // list on two pages, in exchange for no post being unreachable and the
    // graph being walkable end to end. Going much past five would mean a
    // pass is looping rather than converging.
    for (const p of all) {
      const n = relatedSlugs(p.slug).length;
      expect(n, `${p.slug} shows nothing`).toBeGreaterThan(0);
      expect(n, `${p.slug} shows ${n}`).toBeLessThanOrEqual(5);
    }
  });

  it('stays symmetric after capping', () => {
    // Selecting by edge rather than by node is what makes this hold. Two
    // earlier versions capped per node and broke it, each in a way no test
    // caught because the tests read the uncapped graph.
    for (const p of all) {
      for (const other of relatedSlugs(p.slug)) {
        expect(relatedSlugs(other), `${p.slug} → ${other} is one-way`).toContain(
          p.slug
        );
      }
    }
  });

  it('reaches every post from the rendered links alone', () => {
    // Stronger than counting inbound edges: walk the graph from one post and
    // check the whole set is connected. An island of three posts that link
    // only to each other passes an inbound-count check and is still cut off.
    const start = all[0].slug;
    const seen = new Set([start]);
    const queue = [start];
    while (queue.length) {
      for (const next of relatedSlugs(queue.pop()!)) {
        if (seen.has(next)) continue;
        seen.add(next);
        queue.push(next);
      }
    }
    const unreachable = all.map((p) => p.slug).filter((s) => !seen.has(s));
    expect(unreachable, `unreachable from ${start}: ${unreachable.join(', ')}`)
      .toEqual([]);
  });

  it('lets a draft surface other drafts, for review', () => {
    // Reviewing thirty posts means walking between related ones. Safe because
    // a draft page is noindex, nofollow.
    const drafts = all.filter((p) => p.draft);
    const withNeighbours = drafts.filter(
      (p) => relatedPosts(p.slug, { includeDrafts: true }).length > 0
    );
    expect(withNeighbours.length).toBe(drafts.length);
  });

  it('never surfaces a draft from a published post', () => {
    // A published page linking to a noindexed one spends authority on a page
    // search has been told to ignore.
    const draftSlugs = new Set(all.filter((p) => p.draft).map((p) => p.slug));
    for (const p of publishedPosts('en')) {
      for (const r of relatedPosts(p.slug, {})) {
        expect(draftSlugs.has(r.slug), `${p.slug} → draft ${r.slug}`).toBe(false);
      }
    }
  });
});
