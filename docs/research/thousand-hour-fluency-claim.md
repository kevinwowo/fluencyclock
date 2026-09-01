# thousand-hour-fluency-claim

Produced by `/blog-research` on 2026-08-30 and corrected after source review on
2026-08-31. Every URL used by the final draft was requested on one of those dates.

## The number

**"It takes about 1,000 hours to become fluent in Spanish."**

Lingoda states it without attribution, in the same passage as a smaller figure
it *does* attribute:

- **lingoda.com** — "Reaching Spanish fluency levels takes around 1000 hours,
  while reaching a general level of proficiency takes about 600–750 hours."
  The second half is FSI and is named as such. The first half is not sourced.
  <https://www.lingoda.com/blog/en/spanish-language-levels/>
FluentU was inspected as corroborating discovery material, but it is not used in
the final article or source map. Removing it keeps every published claim tied to
a registered, directly checked source.

## The trail

It does not go up through citations — neither page offers one. It goes
*sideways*, into the same page's own table.

Lingoda publishes a per-level table on that page: A1 100–150, A2 200, B1 400,
B2 600, C1 800, **C2 1000+**. On this page, the "1,000 hours to fluency"
sentence is the **C2 row of the table restated as prose**.

## The comparison source

Cambridge English publishes these guided-learning-hour bands for its English
qualifications. The page is registered as `cambridgeHours`, browser verified and
marked `botBlocked` because automated requests return 403:

> A2 180–200, B1 350–400, B2 500–600, C1 700–800, **C2 1,000–1,200**

Every row of Lingoda's table sits at or near the top of the matching Cambridge
band. That close correspondence is evidence of reuse, but **not proof of
provenance**: Lingoda does not identify Cambridge as its source.

Two things follow, and they are the post:

1. **Those bands are published for learners of English.** Applying the same
   absolute totals to Spanish requires an additional assumption the page does
   not state.
2. **C2 and fluent are not synonyms.** The word *fluent* has no official CEFR
   level (`fluent-has-no-definition` establishes this). Restating C2 as fluent
   silently chooses the top level without defining the learner's target.

## The gap

The repetition drops the language, the population, and the level:

| | What the 1,000 is | What it gets read as |
|---|---|---|
| Language | English exams | Spanish |
| Level | C2, top of the scale | "fluent" |
| Kind of figure | Guided learning hours for an exam syllabus | Total time to conversational ability |

## What this site can say

The audit can say the statement is unattributed, the six level totals closely
track Cambridge English guidance, and the word *fluent* has become C2. It cannot
prove the publisher's editorial history or replace the number with one exact
Spanish total from these sources.

**Our own model uses the same Cambridge table, and the post has to say so.**
`TARGET_LEVEL_FACTOR_PROVENANCE` in `src/lib/fsi/proficiency.ts` carries the
disclosure verbatim: the bands are published for English and we assume only the
shape transfers.

The separate source review is now resolved. The current NFATC page lists
Spanish at 30 weeks and a typical week at 23 class hours, so model v2 uses a
transparent 690-class-hour derivation to integrated ILR 3 in Speaking and
Listening. The draft uses that baseline to show why a similar-looking 1,014
C2 estimate still does not validate an undefined 1,000-hour “fluency” claim.

Link targets: `/blog/fluent-has-no-definition`, `/how-we-test`.

## Sources to register

| id | what | verifiedAt |
|---|---|---|
| `lingodaSpanishHours` | The page making the claim, with both figures in one sentence | 2026-08-30 |
| `cambridgeHours` | the English-exam bands that closely match the table | 2026-08-08; browser verified, automated 403 |
| `fsi` | current Spanish 30-week timeline, 23+17 weekly workload and integrated oral endpoint | 2026-09-01 |

## Uncertain

- **The Cambridge relationship is inference, not a stated citation.** Lingoda
  does not say "these are Cambridge's bands". The draft labels the match as
  evidence of reuse and explicitly says it is not proof of provenance. This is
  the sentence a reviewer should read hardest.
- `blog.thelinguist.com`, a third site in the same SERP, returned HTTP 403 to an
  automated fetch and was not checked. It may or may not repeat the figure.
