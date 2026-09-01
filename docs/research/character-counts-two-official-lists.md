# character-counts-two-official-lists

Produced by `/blog-research` on 2026-08-30. Every URL below was requested on
that date.

## The number

**"You need 2,000–3,000 characters for basic literacy."** Sometimes 2,000,
sometimes 2,500, sometimes 3,000, occasionally "4,000–5,000 for comfortable
reading". Attached to Chinese, to Japanese, or to both at once.

Read verbatim on 2026-08-30:

- migaku.com, *Hardest Languages to Learn* —
  "You need to know 2,000-3,000 characters for basic literacy and 4,000-5,000
  for comfortable reading", and separately "you need about 2,000 for basic
  literacy" about Japanese kanji. **No source given for either.**
  <https://migaku.com/blog/language-fun/hardest-languages-to-learn>
- babbel.com, *6 Hardest Languages* — "people studying Mandarin must also
  memorize thousands of special characters", linked to a language-school blog
  rather than to any character list.
  <https://www.babbel.com/en/magazine/6-hardest-languages-for-english-speakers-to-learn>

That people repeat these figures is also visible in search: SEMrush has
`how long does it take to learn 2000 kanji` (20/mo) and
`how long does it take to learn 3000 chinese characters` — the numbers
themselves have become queries.

## The trail

It does not go up. Neither page attributes the figure to anything, and the one
citation Babbel offers is to another blog. There is no earliest source to find
because the number is not a finding — it is a rounded recollection of two real
documents that say different things.

**Both real documents exist, are official, and are live.**

## What the primary sources say

### Japan — 常用漢字表 (jōyō kanji table)

Announced 2010-11-30 by cabinet notice; hosted by the Agency for Cultural
Affairs. Read directly from the table's own front matter, 表の見方及び使い方
item 2:

> 「本表」には，字種 **2136 字**を掲げ，字体，音訓，語例等を併せ示した。

The 前書き states what the table is for, and it is **not** a literacy
threshold. Item 1: it shows a guide (目安) for character use when writing
modern Japanese in general social life — laws, official documents, newspapers,
magazines, broadcasting. Item 2 says it does not extend to specialist fields.
Item 3 excludes proper nouns other than prefecture names.

So 2,136 is *how many characters the government標準ises for public writing in
Japanese*, not how many a reader needs.

- Table PDF (the 2136 figure is on page 1):
  <https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/pdf/joyokanjihyo_20101130.pdf>
- Landing page listing it: <https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/kanji/>

### China — 通用规范汉字表 (Table of General Standard Chinese Characters)

State Council notice 国发〔2013〕23 号, dated 2013-06-05, published 2013-08-19.
The notice page confirms the date and the three-tier structure (一级字表 /
二级字表 / 三级字表) but does not print the counts.

The counts are stated on the Ministry of Education's own announcement:

> 主表共收字8105个，分为三级。一级字表为常用字集，收字3500个，主要满足基础教育和
> 文化普及的基本用字需要，**也可以作为义务教育阶段的识字标准**。二级字表收字3000个
> …一、二级字表合计6500字…三级字表收字1605个

So China does publish a literacy standard, and it is **3,500** — Tier 1,
explicitly named as the literacy standard for compulsory education. Tier 1+2 =
6,500 is the publishing/dictionary/information-processing set.

- State Council notice: <https://www.gov.cn/zwgk/2013-08/19/content_2469793.htm>
- MOE announcement with the counts: <https://www.moe.gov.cn/jyb_xwfb/s5147/201308/t20130828_156388.html>

## The gap

Three things the repetition drops:

1. **Which language.** 2,136 is Japanese. 3,500 is Chinese. Quoting one figure
   for "characters" merges two writing systems with different inventories.
2. **What the list is a list of.** Japan's is a standard for public writing;
   China's Tier 1 is explicitly a literacy standard. Only one of the two is
   about a reader at all.
3. **That a list is not a coverage claim.** "How many do you need" is a
   question about text coverage, and the published coverage research
   (Nation 2006) is measured in word families, not characters. The number of
   items on a government list tells you nothing about what percentage of a
   page you will understand.

The figure people repeat, 2,000, matches neither official document.

## What this site can say instead

`src/lib/fsi/` puts Chinese and Japanese in the top FSI band at 2,200 class
hours. `writing-system-is-the-small-part` already argues that scripts are a
small cost *and explicitly exempts Chinese and Japanese characters*, calling
them "a vocabulary-sized learning task that never stops" that should be
budgeted "as vocabulary … part of the 2,200 rather than a prelude to it."

This post is the follow-on that post leaves open: if characters are vocabulary,
how many is the question actually asking about, and what do the official lists
actually say. It does **not** re-argue the writing-system point.

Link targets: `/blog/writing-system-is-the-small-part`,
`/how-long-to-learn/chinese`, `/how-long-to-learn/japanese`,
`/blog/how-many-words-fluent`.

## Sources to register

| id | what | verifiedAt |
|---|---|---|
| `joyoKanji` | 常用漢字表 PDF, Agency for Cultural Affairs, 2010-11-30. Supports 2,136 and the 目安 framing | 2026-08-30 |
| `tygfhzbNotice` | State Council notice 国发〔2013〕23号. Supports the date and three-tier structure | 2026-08-30 |
| `moeCharTable` | MOE announcement. Supports 8,105 / 3,500 / 3,000 / 1,605 and 识字标准 | 2026-08-30 |
| `nation2006` | already registered. Supports that coverage is measured in word families | 2026-08-08 |
| `fsiCategories` | already registered. Supports Chinese and Japanese in the top band | 2026-08-08 |

Sharing `nation2006` and `fsiCategories` puts the computed edges on
`how-many-words-fluent`, `writing-system-is-the-small-part` and
`japanese-vs-chinese-difficulty` — the three posts a reader here would actually
want. Chosen because they support claims in the text, not to manufacture edges.

## Uncertain

- **The Chinese tier counts are verified from the Ministry of Education's
  announcement, not from the table PDF itself.** The PDF is 96 MB and no PDF
  text tool is available on this machine; `qlmanage` renders page 1 only, and
  the 说明 section is on page 7. The MOE page is a primary government source
  and its figures match the State Council structure, but it is an announcement
  about the document rather than the document.
- **The Japanese figure is verified from page 1 of the table itself** (rendered
  via `qlmanage` and read). That one is first-hand.
- `blog.thelinguist.com` returned **HTTP 403** to an automated fetch on
  2026-08-30. Not cited here, but if it is ever cited it needs browser
  confirmation and `botBlocked: true` (M-018).
- **The keyword cluster is small** — roughly 140/mo across
  `characters`/`kanji` variants, KD 8. This post is credibility content, not a
  traffic play. Worth saying out loud so nobody expects otherwise.
