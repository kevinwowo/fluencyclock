---
name: blog-research
description: "Trace one repeated number back to its origin and produce a research brief plus verified source entries. Run after /blog-topics and before /blog-draft. Use when the user picks a blog topic, asks to trace a claim or figure to its source, or wants sources verified before writing."
argument-hint: "<the number or claim to trace, e.g. 'JLPT N1 needs 900 hours'>"
user-invocable: true
---

# Trace it — $ARGUMENTS

Produce two things: a research brief at `docs/research/<slug>.md`, and draft
entries for `src/data/sources.ts`. **Nothing is written to the post yet.**

The finding this skill is allowed to reach includes "the trail ends". That is
not a failed research session — `sign-language` and `latin` are the site's most
convincing pages and both end that way.

## Step 1 — go up, not sideways

Start from where the number is repeated and follow attribution upward until one
of these:

- **A primary document.** Read what it actually says. Almost always it says
  something narrower than the repetition: a different population, a different
  definition of the endpoint, a different measurement.
- **A circle.** Blog A cites blog B cites blog A. Record the loop; it is the
  finding.
- **Nothing.** The earliest appearance you can find asserts it flat. Record
  what the earliest appearance is and how you established it was the earliest.

Do not stop at a secondary source that merely restates it more respectably.
A university page repeating a figure is still a repetition.

## Step 2 — verify every URL by actually requesting it

`src/data/sources.ts` states the rules at the top of the file. They are not
optional and `sources.test.ts` guards the shape but not the truth:

1. **Every URL has been fetched and confirmed live.** A citation pointing at a
   404 is worse than no citation — it looks like sourcing and is not.
2. **403 is not a dead link.** Publisher blogs and Zendesk help centres refuse
   automated fetches and load fine in a browser. Confirm in a browser, then set
   `botBlocked: true`. See `docs/MISTAKES.md` M-018.
3. **`supports` says what the source actually backs**, tied to a specific claim
   this site makes. Not a topic label.

`verifiedAt` is the date you actually requested it. Not today's date pasted in
because it looks right.

If a primary document is http-only, that needs `httpOnlyBecause` with a written
justification — a link is not blocked as mixed content, but it is still a
downgrade.

## Step 3 — write the brief

`docs/research/<slug>.md`, following the post's required shape
(`docs/CONTENT-PLAN.md` §1) so the draft step has each section's material ready:

```markdown
# <slug>

## The number
What it is, and three places it appears verbatim (URL + date read).

## The trail
Each hop upward, with URLs. Say explicitly where it ends and how you know.

## What the primary source says
Quote the relevant passage. If there is none, say so in one sentence.

## The gap
What the repetition drops: population, endpoint definition, conditions, units.

## What this site can say instead
Which constant in src/lib/fsi/ or which tool answers it, and the numbers it
gives. Link target for the post.

## Sources to register
Draft entries for src/data/sources.ts, each with supports + verifiedAt.

## Uncertain
Anything you could not establish. Be specific — this is what the human
reviewer reads most carefully.
```

## Step 4 — check the internal-link consequence before choosing sources

`src/content/posts/related.ts` computes the blog's internal link graph from
**shared sources, IDF-weighted**. Which sources you register therefore decides
which posts this one links to.

- Two posts sharing an obscure source → strong edge.
- Two posts sharing `fsi`, which nearly everything cites → weak edge.

So pick sources because they support the claims, then *notice* what the
resulting neighbours will be. Do not add a source to manufacture an edge, and
do not plan to hand-write cross-links in the body to compensate.

## Step 5 — report

Tell the user:

- where the trail ended, in one sentence
- how many new sources need registering, and whether any were `botBlocked`
- anything in **Uncertain** that might kill the post

If the trail ended somewhere that makes the post not worth writing — the number
turned out to be correctly sourced and accurately repeated — **say that and
stop.** Writing it anyway produces a post arguing with nobody.

Next step is `/blog-draft`.
