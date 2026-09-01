---
name: blog-topics
description: "Refill the blog topic pool. Mines SEMrush exports and competitor articles for widely repeated numbers that nobody sources, checks each against what this site already publishes, and writes the survivors into docs/CONTENT-PLAN.md. Use when the user asks what to write next, wants blog ideas, says the topic pool is empty, or asks to mine competitors for content gaps."
argument-hint: "[optional: a cluster to focus on, e.g. 'exams' or 'sign language']"
user-invocable: true
---

# Refill the blog topic pool — $ARGUMENTS

The blog has exactly one angle and it does not change:

> **Each post chases one widely repeated number and finds out where it actually
> came from — or shows that it came from nowhere.**

This is the site's only structural advantage. Every constant in `src/lib/fsi/`
carries a `sourceUrl`; every URL in `src/data/sources.ts` has been fetched.
Nobody else in this niche can write these posts. **Do not invent a second
angle** — if you think the angle is exhausted, say so and stop, rather than
quietly widening it.

What this skill automates is *supply*: where the next candidate number comes
from. Previously that was somebody thinking of one.

## Step 0 — read what already exists

Do not skip this. Proposing a topic that is already published is the most
common way this skill wastes an afternoon.

```bash
ls src/content/posts/*.en.mdx | sed 's|.*/||;s|\.en\.mdx||' | sort | column -c 100
```

Also read `docs/CONTENT-PLAN.md` (existing pool + what is blocked and why) and
skim `src/data/sources.ts` for what is already cited.

## Step 1 — where is there demand

```bash
pnpm keywords:report
```

Read the cluster totals. What you are looking for is **not** the biggest
cluster — the biggest ones already have pages. You want a cluster where a
number gets repeated, which usually means informational intent and a SERP full
of blog posts rather than product pages.

If `keywords/` is empty the script fails loudly. That is not a reason to
proceed from memory — `docs/KEYWORD-PULL.md` says what to pull and the user
runs the export.

## Step 2 — get the competitors' claims

Organic Positions exports produce an `UNCOVERED` list with their ranking URLs.
Those URLs are the raw material. If there is no competitor export yet, fall
back to searching the target keyword and taking the top handful of results.

The domains that actually hold these SERPs (checked 2026-08-30):
`fluentu.com`, `lingoda.com`, `blog.thelinguist.com`, `berlitz.com`,
`migaku.com`, `pimsleur.com`, `babbel.com`, `italki.com`.

WebFetch a handful. For each page, pull out **every number stated as fact** —
hours, weeks, word counts, percentages, ages, level mappings.

## Step 3 — the filter that matters

For each number, answer three questions in order. The first "no" kills it.

1. **Is it repeated?** One blog saying it is a typo. Four blogs saying it is a
   candidate. Check whether other pages in the same SERP repeat the figure.
2. **Is the attribution missing or circular?** Follow the citation if there is
   one. A link to another blog post is not a source. A link to a primary
   document that *does* say the number kills the candidate — there is nothing
   to trace.
3. **Can we say something specific about it?** Either we already hold a source
   that contradicts or contextualises it (`src/data/sources.ts`, `src/lib/fsi/`),
   or there is a primary document worth going to get. "Somebody should look
   into this" is not a post.

The best candidates are the ones where the primary source exists and says
something *different* — `fsi-600-hours-misquoted` and `duolingo-34-hours` are
both that shape. The second-best are the ones where the trail genuinely ends;
`sign-language` and `latin` proved those are publishable.

## Step 4 — check it survives the test suite

Two tests in `src/content/posts/posts.test.ts` reject topics outright. Check
the proposed **title** against both before writing it down:

```
does not restate a scenario page
  title must NOT match  /^how long (does it take )?to learn /
  title must NOT match  /how long.*\b<any SCENARIO_SLUG>\b/
```

`SCENARIO_SLUGS` is in `src/content/scenarios/index.ts` — 33 languages. A post
titled "How long does it take to learn Japanese, really?" is a scenario page
wearing a hat; both pages then rank worse.

Also check the title and description are distinct from all 30 published posts
(`writes a distinct title and description per post`).

## Step 5 — write the pool

Append to the **选题池** section of `docs/CONTENT-PLAN.md`. One row per
candidate:

| The number | Who repeats it | Attribution | Nearest keyword (vol/KD) | Do we hold a source? |
|---|---|---|---|---|

**The data-integrity redline applies to this table too.** Every number in it
gets the URL you read it on and the date you read it. If you cannot produce
those, write `TODO(data)` — do not write a plausible-looking figure. The whole
premise of the blog is that other people do exactly that.

Mark a candidate `⛔` with the reason when it is blocked on data we do not
have, the way A3/A4/E7 already are. A blocked candidate recorded honestly is
more useful than a candidate quietly dropped.

## Step 6 — hand back

Report to the user:

- how many candidates survived, and the cluster each came from
- which ones you killed at step 3 and at which question
- anything that would need a SEMrush pull to evaluate

**Do not start writing.** Topic selection is a human call — the user picks one,
then `/blog-research`.
