---
name: blog-draft
description: "Write a blog post and complete all four registration steps — MDX file, slug registry, source IDs, OG card. Run after /blog-research. Use when the user asks to write, draft, or add a blog post, or to turn a research brief into an article."
argument-hint: "<slug>  (a research brief should exist at docs/research/<slug>.md)"
user-invocable: true
---

# Draft and register — $ARGUMENTS

Read `docs/research/<slug>.md` first. If there is no brief, stop and run
`/blog-research` — a post written from memory is the exact failure this blog
exists to criticise.

**Four steps. Missing any one turns a test red, and the red test is not always
where the mistake was.** Do all four before handing back.

## Step 1 — `src/content/posts/<slug>.en.mdx`

The format is **`export const meta`, not YAML frontmatter**. This is the single
most common mistake.

```mdx
export const meta = {
  title: 'The "34 hours equals a semester" claim, read carefully',
  description:
    'One sentence: which number, and what the answer turned out to be. Goes into the meta description and the social card.',
  created_at: '2026-08-30',
  author_name: 'Kevin Fan',
  image: '/og/<slug>.jpg',
  draft: true,
};

Open on the claim itself. No "In this article we will".
```

`draft: true` on every new post, no exceptions. **It must be written out
literally** — `states draft explicitly on every post` reads the file source,
because MDX exports are not checked against `BlogPostMeta` and deleting the
line still compiles clean. Omitting it publishes the post the moment it is
registered, skipping the human review gate.

### Body

Follow the five-part shape from `docs/CONTENT-PLAN.md`:

1. the number, and where it appears
2. tracing upward — who said it first
3. what the primary source actually says (**or: it cannot be traced**)
4. what the repetition drops
5. what the correct answer is, linking to this site's model or tools

Rules the tests enforce on the body:

- **At least two internal links** — `[text](/tools/...)`, `[text](/blog/...)`,
  `[text](/how-long-to-learn/...)`. A post with none is an orphan.
  (`links back into the site from every post`)
- **Zero affiliate links.** `/go/` may appear only on `/courses/*` and
  `/compare/*`. Linking to `/courses/<slug>` is an internal link and is
  encouraged — that is the funnel.
- **No guarantee wording.** `makes no guarantee about anyone learning anything`
  matches `we/you are/you will be + guarantee|promise`, `guarantee(s|d)
  you|fluency|results|success`, `promise(s|d) you|fluency`, and `guaranteed to
  reach|learn|become|speak`. Treat it as a floor, not a definition — see
  `/blog-check`.
- **Do not invent numbers.** Anything not in the brief gets `TODO(data)`.

Do **not** hand-write cross-links to manufacture relationships between posts —
see step 3.

## Step 2 — register the slug

Add one line to `BLOG_POST_SLUGS` in `src/content/posts/index.ts`.

An unregistered `.mdx` file is invisible to the router, the sitemap and most of
the suite at once — written, committed, green, unreachable. `registers every
post file, and every registered post has a file` reads the directory to catch
exactly this.

## Step 3 — register the sources (**at least two**)

Add to `POST_SOURCE_IDS` in `src/data/sources.ts`, keyed by slug:

```ts
'<slug>': ['sourceIdA', 'sourceIdB'],
```

New sources go in the `SOURCES` registry above it first, each with `supports`
(what specific claim it backs) and `verifiedAt` (the date you actually
requested it). `botBlocked: true` for anything that 403s a fetch but loads in a
browser.

From the test's own comment: *"A post whose subject is other people's unsourced
numbers cannot itself be unsourced. This is the single most important check
here."*

**These IDs decide the internal link graph.** `related.ts` weights edges by
shared sources with IDF, so a rare shared source makes a strong edge and a
universal one like `fsi` makes a weak one. Choose sources for what they
support; the graph follows.

## Step 4 — social card

Add an entry to `CARDS` in `scripts/build-og-images.mjs`, then run it:

```js
{
  out: '<slug>.jpg',
  eyebrow: BRAND,
  lines: ['First line', 'second line.'],
  sub: ['Subtitle first line,', 'subtitle second line.'],
}
```

```bash
node scripts/build-og-images.mjs
```

Without it the post falls back to the default card and
`gives every post its own social card` fails.

**The sitemap, the blog index and the internal links are all automatic.** There
is no fifth step.

## Then

Run `/blog-check`. Do not commit, do not push, do not flip `draft`.
