import { POST_SOURCE_IDS } from '@/data/sources';

import {
  BLOG_POST_SLUGS,
  getLocalPosts,
  publishedPosts,
  type BlogPost,
} from './index';

/**
 * Related posts, computed rather than hand-listed.
 *
 * Hand-written "see also" lists cannot work here: a post written first cannot
 * link forward to one written later, and at thirty posts sixteen of them had
 * nothing pointing at them. Those are orphans — reachable only through the
 * index, and earning nothing for anything else.
 *
 * The signal is shared citations, weighted so that a rare source counts for
 * far more than a common one. Nearly every post cites FSI, so sharing it means
 * nothing; two posts both citing Nation's vocabulary study are certainly about
 * the same thing. That is inverse document frequency.
 *
 * Same principle as the scenario pages, which cross-link on a computed
 * language-relatedness factor rather than on an editor's memory.
 *
 * (A previous attempt read `[...](/blog/slug)` links out of the MDX bodies via
 * `import.meta.glob(..., { query: '?raw' })`. It does not work: the MDX plugin
 * claims those files first and the glob returns compiled components whatever
 * the query says. It failed silently, degrading to source overlap alone —
 * which is how the orphan count stayed at sixteen through a green run.)
 */

/** Weight of a source: rarer is worth more. */
function weights(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const ids of Object.values(POST_SOURCE_IDS)) {
    for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const total = Object.keys(POST_SOURCE_IDS).length || 1;
  const w = new Map<string, number>();
  for (const [id, n] of counts) w.set(id, Math.log(total / n));
  return w;
}

function score(a: string, b: string, w: Map<string, number>): number {
  const mine = new Set(POST_SOURCE_IDS[a] ?? []);
  return (POST_SOURCE_IDS[b] ?? [])
    .filter((id) => mine.has(id))
    .reduce((sum, id) => sum + (w.get(id) ?? 0), 0);
}

/** Slots picked per post before symmetrisation. */
const PICKS = 3;
/** How many neighbours a page shows. The graph is built and covered at this size. */
const DEFAULT_LIMIT = 3;

/**
 * The whole graph at once.
 *
 * Computed globally rather than per post, because the property that matters —
 * that nothing is orphaned — belongs to the graph and is invisible from inside
 * a single node. Two passes:
 *
 *   1. Symmetrise. The relation is symmetric, so if A picked B then B is
 *      related to A. Taking a top-N per post breaks that symmetry, and the
 *      broken half is exactly where the orphans were.
 *   2. Cover. Anything still with no inbound link is attached to its own best
 *      partner, so every post is reachable from at least one other.
 */
function buildGraph(): Map<string, string[]> {
  const slugs = [...BLOG_POST_SLUGS] as string[];
  const w = weights();
  const graph = new Map<string, Set<string>>(slugs.map((s) => [s, new Set()]));

  const rankedAll = (slug: string) =>
    slugs
      .filter((other) => other !== slug)
      .map((other) => ({ other, s: score(slug, other, w) }))
      // Ties are common — many posts rest on the same two baseline sources —
      // so break them by slug, for a stable and reproducible graph.
      .sort((a, b) => b.s - a.s || a.other.localeCompare(b.other));

  // Pass 1 wants genuine overlap only. Note that a source appearing in *every*
  // post scores exactly zero — log(n/n) — which is correct: a citation
  // everybody shares distinguishes nothing. FSI is that citation here.
  for (const slug of slugs) {
    const strong = rankedAll(slug).filter(({ s }) => s > 0);
    for (const { other } of strong.slice(0, PICKS)) {
      graph.get(slug)!.add(other);
      graph.get(other)!.add(slug);
    }
  }

  // Pass 2 must not apply that filter. Two posts here cite nothing but their
  // own primary sources plus FSI, so every score they produce is zero and the
  // strong pass leaves them with no edges at all — isolated, which is worse
  // than weakly linked. The fallback takes the best available partner
  // regardless of score, so the graph stays connected.
  for (const slug of slugs) {
    const hasInbound = slugs.some((s) => s !== slug && graph.get(s)!.has(slug));
    if (hasInbound) continue;
    const best = rankedAll(slug)[0]?.other;
    if (best) {
      graph.get(best)!.add(slug);
      graph.get(slug)!.add(best);
    }
  }

  // Sorted but deliberately not truncated. Capping a node's list here would
  // drop one end of an edge and break the symmetry the two passes just
  // established — which is a subtler version of the bug that caused the
  // orphans. The display cap belongs at render time, where it costs nothing.
  return new Map(
    [...graph].map(([slug, set]) => [
      slug,
      [...set].sort(
        (a, b) => score(slug, b, w) - score(slug, a, w) || a.localeCompare(b)
      ),
    ])
  );
}

/**
 * The graph as it is actually rendered.
 *
 * Selected by *edge*, not by node. The relation is symmetric, so an edge is
 * the natural unit, and "each node takes its top three" was the wrong
 * abstraction from the start — it produced both failures this has had:
 *
 *   - Cap a symmetric graph per node and symmetry breaks: A keeps B, B drops
 *     A, and the dropped half is an orphan.
 *   - Move the cap to render time and coverage breaks instead: the neighbour
 *     set is orphan-free and eight posts still sit at position four in every
 *     list, so nothing links to them on the page.
 *
 * Both were invisible to a test that inspected the uncapped graph. The
 * property has to hold on what ships.
 *
 * Three passes, each fixing what the previous one cannot:
 *
 *   1. Take the highest-scoring edges whose endpoints both have room.
 *   2. Cover — a post with no edge takes its best one regardless of whether
 *      the partner is full. One list of four beats a page nothing links to.
 *   3. Connect — join separate components, so the graph can be walked end to
 *      end rather than being islands that each pass a link count.
 */
function renderGraph(limit: number): Map<string, string[]> {
  const full = buildGraph();
  const slugs = [...full.keys()];
  const w = weights();
  const shown = new Map<string, string[]>(slugs.map((s) => [s, []]));

  const link = (a: string, b: string) => {
    if (!shown.get(a)!.includes(b)) shown.get(a)!.push(b);
    if (!shown.get(b)!.includes(a)) shown.get(b)!.push(a);
  };

  // 1. Round-robin rather than greedy. Taking the highest-scoring edges first
  // clusters them among a handful of posts and leaves the rest with nothing,
  // which the coverage pass then has to repair by dumping seven links onto
  // one page. Giving every post its first edge before anyone gets a second
  // keeps the distribution flat and leaves almost nothing for pass 2.
  const ranked = new Map(
    slugs.map((a) => [
      a,
      [...(full.get(a) ?? [])].sort(
        (x, y) => score(a, y, w) - score(a, x, w) || x.localeCompare(y)
      ),
    ])
  );

  for (let round = 1; round <= limit; round++) {
    for (const a of slugs) {
      if (shown.get(a)!.length >= round) continue;
      const b = ranked
        .get(a)!
        .find(
          (candidate) =>
            !shown.get(a)!.includes(candidate) &&
            shown.get(candidate)!.length < limit
        );
      if (b) link(a, b);
    }
  }

  // 2. Anything still isolated attaches to a neighbour, full or not — but to
  // the *least loaded* one rather than the highest scoring. Picking by score
  // sent every orphan to the same post, which ended up with eleven links and
  // a page that reads as a dump.
  const lightest = (candidates: string[]) =>
    [...candidates].sort(
      (x, y) =>
        shown.get(x)!.length - shown.get(y)!.length ||
        score(y, x, w) - score(x, y, w) ||
        x.localeCompare(y)
    )[0];

  for (const slug of slugs) {
    if (shown.get(slug)!.length > 0) continue;
    const host = lightest(full.get(slug) ?? []);
    if (host) link(slug, host);
  }

  // 3. Merge components. Reachability is what makes the links worth having —
  // three posts that link only to each other pass every count-based check and
  // are still cut off from the rest of the site.
  const componentOf = () => {
    const seen = new Map<string, number>();
    let id = 0;
    for (const start of slugs) {
      if (seen.has(start)) continue;
      const queue = [start];
      seen.set(start, id);
      while (queue.length) {
        for (const next of shown.get(queue.pop()!)!) {
          if (seen.has(next)) continue;
          seen.set(next, id);
          queue.push(next);
        }
      }
      id++;
    }
    return seen;
  };

  let parts = componentOf();
  let guard = slugs.length;
  while (new Set(parts.values()).size > 1 && guard-- > 0) {
    const main = parts.get(slugs[0])!;
    const outside = slugs.find((x) => parts.get(x) !== main)!;
    const inMain = (c: string) => parts.get(c) === main;
    const bridge =
      lightest((full.get(outside) ?? []).filter(inMain)) ??
      lightest(slugs.filter(inMain));
    link(outside, bridge);
    parts = componentOf();
  }

  return shown;
}

const cache = new Map<number, Map<string, string[]>>();
function graph(limit: number): Map<string, string[]> {
  if (!cache.has(limit)) cache.set(limit, renderGraph(limit));
  return cache.get(limit)!;
}

export type RelatedPost = Pick<BlogPost, 'slug' | 'title' | 'description'>;

/**
 * What a post links to as rendered, drafts included. This is what the graph
 * tests check — the uncapped neighbour set is an implementation detail and
 * having the property there did not stop eight posts being unreachable.
 */
export function relatedSlugs(slug: string, limit = DEFAULT_LIMIT): string[] {
  return graph(limit).get(slug) ?? [];
}

/**
 * What the page renders.
 *
 * Drafts are filtered here rather than excluded from the graph, so the shape
 * is checkable before publication rather than on launch day.
 *
 * `includeDrafts` is set only when the page being rendered is itself a draft.
 * A published post must never link to an unreviewed one — that advertises it
 * and spends authority on a page search has been told to ignore. But a draft
 * linking to other drafts is a review aid on a noindexed page, and being able
 * to walk between related drafts is most of what makes reviewing thirty of
 * them tractable.
 */
export function relatedPosts(
  slug: string,
  { limit = DEFAULT_LIMIT, includeDrafts = false } = {}
): RelatedPost[] {
  const pool = includeDrafts ? getLocalPosts('en') : publishedPosts();
  const available = new Map(pool.map((p) => [p.slug, p]));
  // No further slicing — the graph is already built at this limit, and
  // trimming again here is what produced the orphans.
  return relatedSlugs(slug, limit)
    .map((s) => available.get(s))
    .filter((p): p is BlogPost => Boolean(p))
    .map((p) => ({ slug: p.slug, title: p.title, description: p.description }));
}
