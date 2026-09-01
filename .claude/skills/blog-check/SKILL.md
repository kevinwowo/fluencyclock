---
name: blog-check
description: "Run every gate on a blog draft and produce the human review checklist. Runs the test suite, typecheck, source liveness and the computed link graph, then reports what a machine cannot judge. Use after /blog-draft, or when the user asks to check, verify, or QA a post before publishing."
argument-hint: "<slug>"
user-invocable: true
---

# Check the draft — $ARGUMENTS

This skill does not invent checks. The repository already has 21 rules in
`src/content/posts/posts.test.ts` and they are the standard. What is added here
is the handful of things a machine can verify but the suite does not, plus the
list of things only a person can.

## Machine gates

```bash
pnpm test
pnpm typecheck
node scripts/build-og-images.mjs
```

If `pnpm test` fails, read which rule failed before changing anything — the
red test is often not where the mistake is. The usual mapping:

| Failing test | What you actually forgot |
|---|---|
| `registers every post file...` | step 2, the slug registry |
| `cites sources on every post` | step 3, fewer than two source IDs |
| `gives every post its own social card` | step 4, the `CARDS` entry or the re-run |
| `states draft explicitly on every post` | the literal `draft:` line in the MDX |
| `does not restate a scenario page` | the title is a scenario-page title |
| `links back into the site...` | fewer than two internal links in the body |
| `leaves no post unreachable...` | source choice left the post an orphan |

## Gates the suite does not cover

**1. Are the new source URLs actually live?**
`sources.test.ts` guards the shape of the registry, not the truth of it. Fetch
each URL added for this post. A 403 is not a dead link — confirm in a browser
and mark `botBlocked: true` (M-018). Confirm `verifiedAt` is the date you
really requested it.

**2. What does the link graph do with this post?**
Print the computed neighbours and read them:

```bash
node --experimental-strip-types -e "import('./src/content/posts/related.ts').then(m => console.log(m.relatedSlugs('<slug>')))" 2>/dev/null \
  || pnpm test -- posts.test.ts
```

If that does not run cleanly, read `relatedPosts()` in
`src/content/posts/related.ts` and reason from the registered source IDs. Ask
whether a reader on this post would find those neighbours useful. If the
neighbours look arbitrary, the source list is the thing to revisit — **not** the
body. Hand-written cross-links do not fix a bad graph, and the test checks the
*rendered* graph rather than the abstract one.

**3. Redlines.**

```bash
python3 .claude/skills/security-scan/scripts/scan_staged.py
```

Also confirm by reading: zero `/go/` links in the post, and every number in the
body traceable to `docs/research/<slug>.md`.

## What only a person can check

Report these to the user as an explicit list. They come from
`docs/REVIEW-QUEUE.md`, and they are the reason `draft: true` exists:

1. **Is the tracing right?** The post claims a number comes from a particular
   document. Does that document say that?
2. **Is anything over-claimed?** Especially passages marked as inference rather
   than evidence.
3. **Tone.** Has it become argumentative for its own sake?
4. **Conflicts with the user's own knowledge.** Kevin is a native Chinese
   speaker — on anything touching Chinese or HSK his judgement beats the draft's.

### On the guarantee test specifically

`makes no guarantee about anyone learning anything` is **a heuristic, not a
compliance review.** It matches a list of phrasings; rewording gets past it —
burying the subject in a subordinate clause is enough. The FTC standard is the
overall impression a reader takes away, not a keyword.

So before `draft: true` comes off, a person reads the whole post asking *"would
a reader think this is a promise?"* — not *"did a regex fire?"*

## Report

Give the user: which gates passed with their real output, the computed
neighbours, and the four-item human list above. Then stop.

Publishing is `/blog-publish`, after the user has read it.
