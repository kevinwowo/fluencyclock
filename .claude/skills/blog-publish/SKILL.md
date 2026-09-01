---
name: blog-publish
description: "Take a reviewed blog draft out of draft state after the user has read it. Flips draft to false, re-runs the gates, and confirms the post entered the published set. Use when the user says a post is approved, reviewed, or ready to publish."
argument-hint: "<slug>"
user-invocable: true
---

# Publish — $ARGUMENTS

## Precondition

**The user must have read the post.** Not `/blog-check` passing — that only
proves the machine-checkable rules hold. The review gate exists for the four
things a machine cannot judge (`docs/REVIEW-QUEUE.md`), and this blog's subject
matter makes being wrong the most embarrassing possible outcome.

If the user has not said they read it, ask. Do not infer approval from "looks
good" about the check output.

## Do

1. In `src/content/posts/<slug>.en.mdx`, change `draft: true` to `draft: false`.
   **Keep the line.** Deleting it passes today and fails
   `states draft explicitly on every post`, and more importantly it removes the
   record that the gate was ever applied.

2. Re-run the gates:

```bash
pnpm test
pnpm typecheck
```

3. Confirm the post actually entered the published set — `publishedPosts()`
   drives the blog index, the sitemap and the nav, and the internal link graph
   changes shape when a post stops being a draft (`never surfaces a draft from
   a published post` is about exactly this boundary).

4. Update `docs/CONTENT-PLAN.md`: mark the topic-pool row published.

## Do not

- **Do not `git commit`, `git push`, or deploy.** Prohibited in `CLAUDE.md`;
  the user runs these.
- Do not publish several posts at once. `docs/REVIEW-QUEUE.md` records the
  reasoning: a batch appearing simultaneously is the clearest content-farm
  signal a young site can send. Space them out.

## Report

Tell the user the post is published locally, the test count, and that
committing and deploying is theirs to do.
