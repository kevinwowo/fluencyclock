# keywords/ — raw SEMrush exports

Drop CSVs here and run:

```bash
pnpm keywords:report
```

**The CSVs themselves are gitignored.** What gets committed is the conclusion
drawn from them, in `docs/KEYWORDS.md`. Two reasons: redistributing a SEMrush
export from a GitHub repo is a licence question nobody here has answered, and a
50,000-row CSV does not belong in version control.

That means **this directory is empty on a fresh clone**. The report script
fails loudly rather than silently reporting zero, but if you need the numbers
re-derived you have to pull the exports again.

## How to pull

Keyword Magic Tool → seed → **Broad Match** → Export (CSV).
**Database: United States. Language: English.**

Default columns are what the script reads: `Keyword` `Volume` `Keyword
Difficulty` `Intent` `CPC`. Low-volume rows come out with a blank KD — that is
SEMrush, not a parse failure.

For a competitor: Domain Overview → Organic Research → Positions → Export.
Same database.

## What is here now

| File | Shape | Pulled | Feeds |
|---|---|---|---|
| `how-long-to-learn_broad-match_us_2026-08-08.csv` | Keyword Magic | 2026-08-08 | scenario pages, `docs/KEYWORDS.md` |
| `language_broad-match_us_2026-08-08.csv` | Keyword Magic | 2026-08-08 | ranking pages, sign-language gap |

A third export from that pull — `rocket-languages` — produced the conclusion in
`docs/KEYWORDS.md` that the commercial cluster is only 8,690/month and is not
worth ranking effort. It is not kept here; the conclusion is enough.

## What is still missing

**Actionable checklist: [`PULL-NOW.md`](./PULL-NOW.md)** — exact seeds, settings and
filenames. Background and reasoning in `docs/KEYWORD-PULL.md`. Short version:

- **Batch 4, exam hours** (`HSK` / `JLPT` / `TOPIK` / `how many hours to pass`).
  The two files above contain nine exam keywords between them, all at 20/mo,
  all phrased `how long does it take to learn hsk N`. That is not enough to
  decide anything. Blocks two planned posts and up to six tools.
- **Competitor Organic Positions** for the domains that actually hold the
  SERPs: `fluentu.com`, `lingoda.com`, `blog.thelinguist.com`, `berlitz.com`,
  `migaku.com`. This is what `/blog-topics` step 2 reads.

## Do not bother with

`studytogether.com`. Pulled 2026-08-21, checked 2026-08-30: **100% of its
non-brand top-20 rankings are outside language learning.** It sells virtual
study rooms — Zoom, Discord, "study spots near me". The report script now warns
about this shape automatically, but the cheapest check is still to look at the
domain first.

## Reading the report

```bash
pnpm keywords:report                      # every file, the site's own clusters
node scripts/keyword-report.mjs --seed jlpt --top 40
node scripts/keyword-report.mjs --file language
```

Volumes are third-party-proxied, not a direct SEMrush pull. **One significant
figure.** `docs/KEYWORDS.md` carries the same caveat and it is there for the
same reason the merchant data carries `fetchedAt`: we cannot verify nothing was
cached or rewritten in the middle.
