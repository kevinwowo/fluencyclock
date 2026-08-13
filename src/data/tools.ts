/**
 * The tool registry.
 *
 * A tool earns a page by answering a question the other tools do not. That is
 * the only bar, and it is the same test `docs/KEYWORDS.md` applies to content:
 * put two tools side by side, and if one is the other with a label changed,
 * they are one tool.
 *
 * Concretely, these all fail the bar and are deliberately absent:
 *
 *   - one calculator per language ("Spanish calculator", "Japanese
 *     calculator") — same computation, thirty URLs, the exact bulk-template
 *     pattern CLAUDE.md forbids
 *   - one page per CEFR level — search data puts that cluster at 10-20/mo
 *     (docs/KEYWORDS.md), so 36 pages would chase nothing
 *   - "how many hours to learn X" as its own tool — that is /calculator with
 *     different wording
 *
 * Every tool is a plain GET form rendering server-side on its own URL, like
 * /calculator. No JS, shareable answers, no hydration cost.
 *
 * `status` is honest: 'live' has a route, 'planned' does not yet and is listed
 * so the roadmap is visible and so nothing gets built twice. Only 'live' tools
 * appear in navigation and the sitemap.
 */

export type ToolStatus = 'live' | 'planned' | 'blocked';

export type Tool = {
  slug: string;
  /** Nav and index label. Short. */
  name: string;
  /** The question this tool answers, phrased as a searcher would ask it. */
  question: string;
  /** One line for the index page. */
  summary: string;
  /**
   * Why this is not another tool with a different label. Written at the time
   * the tool is proposed — if this is hard to write, the tool should not exist.
   */
  distinctBecause: string;
  /**
   * The search intent, and what is actually known about its size. Unverified
   * guesses are marked as such rather than dressed up as data.
   */
  intent: string;
  status: ToolStatus;
  /** Set when status is 'blocked' — what is missing. */
  blockedOn?: string;

  // ---- page content (live tools only) ----
  //
  // A tool page was a form and one sentence: 200-280 words, no headings, no
  // FAQ, no sources. These pages are the product, not the marketing around
  // it, and they were the thinnest thing on a site whose scenario pages run
  // to 1,900 words.
  //
  // Written per tool rather than generated. If two tools could share this
  // copy they are the same tool, which is the test the registry already
  // applies through `distinctBecause`.

  /** How the arithmetic works, in the tool's own terms. Two or three paragraphs. */
  howItWorks?: string[];
  /**
   * What this tool refuses to answer, and why. Every tool here has one, and it
   * is the most useful thing each of them does.
   */
  refusal?: { headline: string; body: string };
  /** Questions specific to this tool. Must not repeat across tools. */
  faqs?: { question: string; answer: string }[];
};

/**
 * Where a tool lives. The calculator predates /tools and keeps its own URL —
 * it is linked from the nav and from every scenario page, and moving it would
 * break those for no gain.
 */
export function toolHref(tool: Tool): string {
  return tool.slug === 'calculator' ? '/calculator' : `/tools/${tool.slug}`;
}

export const TOOLS: Tool[] = [
  {
    slug: 'calculator',
    name: 'Time calculator',
    question: 'How long will this language take me?',
    summary:
      'FSI class hours, adjusted for your target level, study method, and the languages you already speak.',
    distinctBecause:
      'The base case every other tool is a variation on: hours in, time out.',
    intent:
      'Entry is from content pages, not from search — "how long to learn a language calculator" is 20/mo (SEMrush, US, 2026-08-08). This is the conversion step, not the acquisition step.',
    status: 'live',
    howItWorks: [
      'Every estimate is one multiplication. The FSI baseline for your language — 600 hours for Spanish, 2,200 for Mandarin — is multiplied by the share of it your target level needs, by a discount for languages you already speak, by a multiplier for how you study, and by a penalty for the handful of languages FSI marks as harder than their band.',
      'Only the first number in that chain is published. FSI states the baseline; everything applied on top is ours. The level factors are normalised against Cambridge\u2019s published guided-learning bands and every one lands inside its range. The method multipliers, the related-language discounts and the within-band penalty are estimates, marked as such in the code and in the caveats under every result.',
      'The calendar figure is then just division: total hours over the hours a week your pace supplies. That part is arithmetic and carries no assumptions beyond the ones already made — which is why the hour count, not the finish date, is the number worth arguing about.',
    ],
    refusal: {
      headline: 'It will tell you your plan does not work',
      body: 'Ask for C1 by app and it does not return a large number — it says the method tops out around B1 and stops. A long project and an impossible one look identical when both are printed as hours, and they call for opposite responses: one needs patience, the other needs a different method. Most calculators in this category always return a figure, which is why they are useless at exactly the moment you most need an answer.',
    },
    faqs: [
      {
        question: 'Why does this give a bigger number than other calculators?',
        answer: 'Two reasons, both deliberate. We treat FSI\u2019s 600 hours as reaching C1 rather than something lower, which is the conservative reading of a conversion no standards body has ever published — and it makes our figures larger. And we apply a method multiplier that most calculators skip entirely, which is the single biggest factor after the language. An overestimate fails safely; someone who budgets too little abandons the language and concludes they are bad at languages.',
      },
      {
        question: 'Are the FSI hours real, or an internet myth?',
        answer: 'Real, published, and routinely misquoted. The US State Department runs a language school for its diplomats and publishes how many class hours its own students need per language. What gets lost in quotation is that those are class hours rather than total study time, in full-time small-group instruction, reaching professional working proficiency rather than conversational ability. All three of those assumptions inflate the figure relative to how it is usually used.',
      },
      {
        question: 'Why does it ask what languages I already speak?',
        answer: 'Because the effect is large enough to change decisions and is almost never modelled. Spanish takes roughly 30% off Portuguese; it takes nothing at all off Japanese. Leaving the field blank gives you the figure for someone starting from English alone, which is the right default and is wrong for a lot of people. The discount is capped so listing five Romance languages cannot make Italian look nearly free.',
      },
      {
        question: 'How accurate is this?',
        answer: 'It is a model, built by one person, whose baseline is published and whose other factors are estimates. The most defensible thing in it is not any absolute number but the ratios: Mandarin costs roughly 3.7 times Spanish, and that relation survives every assumption you might disagree with, because the same assumptions apply to both. Treat the absolutes as planning figures with a wide spread and the ratios as solid.',
      },
      {
        question: 'Why are there no course links on this page?',
        answer: 'So that it can be posted to Reddit and other communities without being an advertisement, and so that the recommendations it produces are believable. Affiliate links appear only on the course and comparison pages, which is enforced by a test rather than by intention. It also means the matching rules can be checked: they were written before any merchant existed, and the ranking code cannot read commission rates.',
      },
    ],
  },
  {
    slug: 'hours-per-day',
    name: 'Daily time needed',
    question: 'I want to reach B2 by a date. How much do I need to study a day?',
    summary:
      'Pick a language, a level, and a deadline. Returns the daily study time that gets you there — or says plainly that no daily figure does.',
    distinctBecause:
      'The calculator solves for time given effort. This solves for effort given time, and it is the version that can return "impossible", which is the more useful answer.',
    intent:
      '"how many hours a day to learn spanish" and variants. Not yet pulled — listed in docs/KEYWORD-PULL.md.',
    status: 'live',
    howItWorks: [
      'Total study hours do not depend on how fast you go — a language costs what it costs. So this is a division: the hours your target needs, spread across the months you have and the days a week you will actually sit down.',
      'The hours themselves come from the FSI baseline for your language, multiplied by how much of it your target level needs, by what you already speak, and by the method you picked. The method multiplier is the one that moves the answer most, and it grows with the level — self-study is 25% overhead at A1 and 70% at C1.',
      'The result rounds up to the next five minutes, always up. Rounding down would hand you a figure that misses the deadline.',
    ],
    refusal: {
      headline: 'It returns no number when the method cannot get there',
      body: 'Ask for C1 by app and there is no daily figure, because no quantity of app-only study reliably reaches C1. Dividing an impossible total by a number of days produces a possible-looking answer to an impossible question, which is worse than saying so. The tool names the ceiling instead.',
    },
    faqs: [
      {
        question: 'Why does it say five hours a day is a full-time job?',
        answer: 'Because FSI\u2019s own intensive programme runs about five hours of class a day plus homework, and that is a full-time occupation for a paid diplomatic student. Past that threshold the arithmetic still works and stops describing anything a person fits around a life, so the tool flags it rather than printing the number as though it were an ordinary plan.',
      },
      {
        question: 'Does studying fewer days a week just mean longer sessions?',
        answer: 'Arithmetically yes, and the tool computes exactly that — three days a week needs roughly twice the daily minutes of six. Whether that is a good trade is a separate question the tool cannot answer: the 1993 deliberate-practice research found benefits falling off past about four hours a day, so concentrating a week into two long sessions is not equivalent to spreading it.',
      },
      {
        question: 'What if I miss days?',
        answer: 'The total does not move, so every missed session redistributes onto the ones remaining. That is why the answer is expressed as a daily figure rather than a finish date — a date implies the plan absorbs interruptions, and it does not. Re-running this with your real days-per-week rather than your intended one usually produces a more honest number.',
      },
    ],
  },
  {
    slug: 'can-i-learn-in',
    name: 'Can I learn it in time?',
    question: 'Can I learn Spanish in 3 months?',
    summary:
      'A yes or a no, the level you would actually reach in that window, and what the honest version of the plan looks like.',
    distinctBecause:
      'Same inputs as the daily-time tool, opposite output shape: a verdict rather than a number. The searcher has already decided the deadline and wants judgement on it.',
    intent:
      '"can i learn spanish in 3 months", "can i learn japanese in a year" — a large long-tail family. Volumes not yet pulled.',
    status: 'live',
    howItWorks: [
      'Your window and your pace give a fixed number of hours: minutes a day, times days a week, times the weeks in the months you named. That is the budget, and it does not care what you hope to reach.',
      'Then the model walks down the CEFR levels from C2, asking of each one whether your budget covers it and whether your method can deliver it at all. The highest level that passes both tests is the answer. Both conditions matter and they fail differently — running out of time and hitting a ceiling call for opposite responses.',
      'When even A1 is out of reach, it reports the fraction of A1 the window buys instead of returning nothing. Cambridge puts the first two levels together near 200 hours, so a short window falling short of A1 is ordinary rather than a failure.',
    ],
    refusal: {
      headline: 'It will not tell you that three months is enough',
      body: 'The honest answer to "can I learn Spanish in three months" is usually no, followed by the level you would actually reach — which is the useful half and the half that gets left out everywhere else. A tool that returned encouragement here would be worth nothing.',
    },
    faqs: [
      {
        question: 'Everyone else says three months is enough. Why does this say no?',
        answer: 'Because "enough" is doing the work in that claim and nobody defines it. Three months of serious study genuinely produces something real — the step that does not survive scrutiny is calling that fluency. This tool asks you for a CEFR level precisely so the noun cannot go missing, and then answers the question you actually asked.',
      },
      {
        question: 'What is the difference between running out of time and hitting a ceiling?',
        answer: 'Running out of time means a number of months exists and yours is smaller — extending the window fixes it. Hitting a ceiling means no number of months exists, because the method tops out below your target. The first calls for patience and the second calls for a different method, so the tool distinguishes them explicitly rather than reporting both as "not yet".',
      },
      {
        question: 'Does it account for me being unusually motivated?',
        answer: 'No, and nothing published would let it. The FSI figures are averages over screened, paid, full-time adult students, which is already a motivated population — so the baseline is not a lazy person\u2019s number that determination beats. Individual variation around these averages is real and large, and no source we could cite quantifies it.',
      },
    ],
  },
  {
    slug: 'known-language-boost',
    name: 'Head start from what you speak',
    question: 'I speak Spanish. How much faster is Portuguese?',
    summary:
      'The measurable head start one language gives another, shown as hours saved rather than a vague "it helps".',
    distinctBecause:
      'The only tool whose subject is the relationship between two languages rather than one language on its own.',
    intent:
      '"does spanish help with portuguese", "is italian easy if you speak spanish". Volumes not pulled; the model already computes this factor for every pair.',
    status: 'live',
    howItWorks: [
      'The model looks at how your languages relate to the target across four channels: a shared branch, a shared family, a shared script, and typological similarity between languages that are unrelated by descent. Each contributes a discount, and the total is capped so stacking several known languages cannot produce an implausible result.',
      'It then runs the estimate twice — once with what you speak, once from English alone — and reports the difference in hours. Hours rather than a percentage, deliberately: "8% faster" sounds like a reason to choose a language, and "about 40 hours off a 500-hour project" sounds like what it is.',
    ],
    refusal: {
      headline: 'It reports zero, and zero is the point',
      body: 'Ask what Spanish does for Japanese and the answer is nothing. A tool that always finds an encouraging number is not measuring anything, and the 30% for Spanish to Portuguese only means something because Spanish to Japanese comes back empty.',
    },
    faqs: [
      {
        question: 'I studied a language for years and it says zero. Is that right?',
        answer: 'If the pair is unrelated, yes. What transfers between unrelated languages is the skill of having learned one — study habits, tolerance for ambiguity, knowing what a case or an aspect is — and that is genuinely valuable and does not convert into hours. The model prices linguistic relatedness, which is a narrower thing than experience.',
      },
      {
        question: 'Why do Japanese and Korean get a discount when they are unrelated?',
        answer: 'Because relatedness by descent is not the only thing that transfers. Japanese and Korean share a great deal of structure — verb-final order, particles marking grammatical role, elaborate honorific systems — and a learner of one meets familiar machinery in the other. The model calls this a typological pairing and treats it as a real head start, which it is, with a coefficient that is ours rather than published.',
      },
      {
        question: 'Can I enter a language I only half-speak?',
        answer: 'The model assumes B1 or above in what you list, because that is roughly where a language is internalised enough to transfer. Listing something you studied for a term will overstate your head start. If you are unsure, leave it out — the estimate errs upward, which fails more safely than the alternative.',
      },
    ],
  },
  {
    slug: 'compare-languages',
    name: 'Compare languages',
    question: 'Is Japanese harder than Chinese?',
    summary:
      'Two to five languages side by side on hours, band, and what the time is actually spent on.',
    distinctBecause:
      'Comparative rather than absolute. The ranking pages answer "which is hardest overall"; this answers "which of these specific ones, for me".',
    intent:
      'The 90,000/mo difficulty cluster (docs/KEYWORDS.md) is dominated by superlatives, but the pairwise "X vs Y harder" long tail sits under it and is unserved by a static ranking.',
    status: 'live',
    howItWorks: [
      'Each language you pick is run through the same estimate at the same target level, method and background, so the only thing varying between rows is the language itself. Then they are sorted by hours and shown as a multiple of the cheapest.',
      'The multiples are the robust part. Whatever you make of the absolute figures — and they rest on assumptions about class hours, endpoints and method coefficients that are all arguable — those assumptions apply identically to every row. So the ratio between two languages survives disagreements the individual numbers do not.',
      'What you already speak is applied per row, which is where the order can change: a Spanish speaker faces a cheaper Portuguese than the published figure, and the table reorders accordingly.',
    ],
    refusal: {
      headline: 'It will not rank inside an FSI band',
      body: 'Mandarin, Cantonese, Korean and Arabic share one figure because FSI publishes one figure for them. Where two languages tie, they tie — inventing an order would mean adding a personal judgement to public data and presenting the result as the data.',
    },
    faqs: [
      {
        question: 'Why do several languages show identical hours?',
        answer: 'Because FSI publishes four hour bands rather than a ranked list, and everything inside a band carries the same figure. Russian and Greek are both 1,100 hours; that is not the tool rounding, it is what the source says. Any page that ranks them against each other has added an ordering the data does not contain.',
      },
      {
        question: 'Why does Portuguese sometimes beat Spanish?',
        answer: 'If you told it you speak Spanish. The two share an FSI band at 600 hours, and the related-language discount applies to Portuguese and not to the language you already have — so Portuguese comes out cheaper for you specifically. This is the case the static ranking pages cannot show, and the reason this tool exists alongside them.',
      },
      {
        question: 'Can I compare more than five?',
        answer: 'No, and the cap is deliberate rather than technical. Past about five rows the table stops being a comparison and becomes a ranking, which is what the difficulty pages already do for all thirty at once. If you are choosing between eight languages you are not comparing, you are browsing.',
      },
    ],
  },
  {
    slug: 'cost-to-learn',
    name: 'Cost to fluency',
    question: 'What will this actually cost me?',
    summary:
      'Total spend to a target level by method, including the free routes, with the assumption behind every figure shown.',
    distinctBecause:
      'Money, not time. It is the only tool whose answer can be zero, and the only one where the honest recommendation is often "spend nothing yet".',
    intent:
      '"how much does it cost to learn a language", "is italki worth it". Commercially the closest tool to the merchant pages, which is exactly why its assumptions have to be visible.',
    status: 'live',
    howItWorks: [
      'The hours come from the model. The money comes from the merchant table, where every price carries the date it was checked. Multiply the months your pace implies by what each option charges per month, and a one-off purchase shows its actual total rather than a monthly slice of it.',
      'A one-off is amortised over twelve months internally when comparing against a budget, because a course bought once is worked through over roughly a year. That amortised figure is never displayed as a price — you are not charged $21.67 a month for a $260 course, and showing it as though you were is how a $260 course once displayed on this site as "Free".',
    ],
    refusal: {
      headline: 'It gives no total when the method cannot reach the level',
      body: 'Money does not move a ceiling. Ask what it costs to reach C1 by app and the honest answer is that the budget question is the wrong one — no amount buys that level by that method, and a number here would imply otherwise.',
    },
    faqs: [
      {
        question: 'Why is the bottom of the range zero?',
        answer: 'Because for most methods there is a free option that genuinely works, and it is in the results by rule rather than by generosity — every recommendation on this site must include at least one zero-commission option, enforced by a test. Anki and Language Reactor cost nothing and earn us nothing, and for a beginner who has not yet proved they will show up, spending nothing is usually the correct recommendation.',
      },
      {
        question: 'Does this include exam fees, books and travel?',
        answer: 'No. It prices the study method and nothing else. The largest omission is not any of those — it is the months you spend not studying, which lengthen the calendar without changing the hours and are the dominant cost in most real budgets. Treat the output as the floor of what a completed project costs.',
      },
      {
        question: 'The price shown does not match what I see on their site.',
        answer: 'Then theirs is right and ours is stale. Every merchant record carries a `fetchedAt` date and anything over ninety days old is flagged; prices in this category change constantly and promotional pricing is common. The date exists so you can distrust the figure once it ages, which is a more useful design than a number that pretends to be current.',
      },
    ],
  },
  {
    slug: 'fsi-categories',
    name: 'FSI category lookup',
    question: 'What FSI category is Vietnamese?',
    summary:
      'Every language FSI publishes a figure for, its hours, and both numbering schemes — because two incompatible ones circulate.',
    distinctBecause:
      'A reference lookup, not a calculation. Nothing is personalised; it is the underlying table, searchable.',
    intent:
      '"fsi language categories", "fsi category 4 languages". Also the page that resolves the I-IV versus I-V confusion recorded in docs/MISTAKES.md M-005.',
    status: 'live',
    howItWorks: [
      'This is a lookup rather than a calculation — nothing is personalised. It shows every language the Foreign Service Institute publishes a figure for, its class hours, and both category numbering schemes that circulate for those hours.',
      'Both schemes appear because both are in use and neither is wrong. The four-tier version puts German at Category II; the five-tier version carves out a separate Category II and pushes German to III, moving everything below it down a number. A page quoting a Roman numeral with no hour figure cannot be reconciled with any other page.',
    ],
    refusal: {
      headline: 'It has no entry for languages FSI never taught',
      body: 'Navajo, Basque, Icelandic and many others have no published figure, because FSI teaches what its diplomats need. A list that includes them has switched sources without saying so, and this one returns nothing rather than filling the gap with somebody else\u2019s estimate.',
    },
    faqs: [
      {
        question: 'Which numbering scheme is the official one?',
        answer: 'The State Department\u2019s own materials use four groupings. The five-tier version is a widely reproduced variant, not an error — it separates a small group into its own category. Neither is authoritative enough to make the other wrong, which is exactly why a category number alone is unusable and why everything on this site is keyed on hours instead.',
      },
      {
        question: 'What does the dot next to some languages mean?',
        answer: 'FSI marks a handful of languages as usually harder than others in their band — Japanese, Finnish, Hungarian, Thai and Vietnamese among them — without publishing a separate hour figure for them. Our model applies an estimated 15% penalty to those, which is our coefficient and not a published one, and it is labelled as an estimate wherever it appears.',
      },
      {
        question: 'Why does the State Department publish this as an image?',
        answer: 'We do not know, and it matters more than it sounds. Because the official chart is an image rather than structured data, every per-language assignment in circulation travels through third-party transcriptions, and errors propagate. Our table is reconciled against reproductions that agree with each other and with the official hour bands, which is the best available and is not the same as the primary source.',
      },
    ],
  },
  {
    slug: 'script-time',
    name: 'Writing system time',
    question: 'How long to learn hiragana, or 2,000 kanji, or the Arabic script?',
    summary:
      'The writing system on its own, separated from the language — because for some languages it is a week and for others it is a third of the work.',
    distinctBecause:
      'Scopes to one component of a language rather than the whole. Every other tool answers "the language"; this answers "the part everyone asks about first".',
    intent:
      '"how long to learn hiragana", "how long to learn 2000 kanji", "how long to learn the arabic alphabet". Genuinely separate searches from the language itself.',
    status: 'blocked',
    blockedOn:
      'No sourced hour figures for scripts in isolation. FSI publishes whole-language hours only. Needs a citable source per script before any number is shown — see the data-integrity rules in CLAUDE.md.',
  },
  {
    slug: 'which-language',
    name: 'Which language should I learn?',
    question: 'I have 6 months and 30 minutes a day. What is realistic?',
    summary:
      'Works backwards from your constraints to the languages you could actually reach a useful level in.',
    distinctBecause:
      'The language is the output, not the input. Every other tool starts by asking which language you want.',
    intent:
      '"what language should i learn", "easiest language to learn for english speakers" (6,600/mo, KD 28) — the ranking page answers the general case, this answers the constrained one.',
    status: 'live',
    howItWorks: [
      'This runs the model backwards across every language at once. Your window and pace fix a budget of hours; each of the thirty-odd languages is then tested against your target level, with your background applied, and sorted into those that fit and those that do not.',
      'Both lists are shown. The languages that do not fit are the more useful half — knowing that Mandarin costs roughly four times Spanish is the single most valuable fact in this dataset, and filtering it out to keep the answer positive would remove it.',
    ],
    refusal: {
      headline: 'It will return an empty list',
      body: 'If nothing reaches your target in your window, that is the answer. The tool then distinguishes whether time or your method is the binding constraint, because lowering the target, changing the method and extending the window are three different fixes and only one of them applies.',
    },
    faqs: [
      {
        question: 'It says nothing fits. What do I change first?',
        answer: 'The target, then the method, then the window — in that order of effect. B1 is roughly half of B2 in hours, so lowering one level is the largest single lever. Method is next and is worth up to a factor of three. Extending the window is the weakest of the three and the one people reach for first.',
      },
      {
        question: 'Why is the cheapest language not always the right choice?',
        answer: 'Because hours are the largest input to this decision and not the only one. Dutch sits in the cheapest band and is among the hardest languages here to actually practise, since almost everyone you would practise with speaks better English than your Dutch. Spanish beats Italian at identical hours because of what surrounds it. Nothing published measures that, including this tool.',
      },
      {
        question: 'Does it consider what I want to use the language for?',
        answer: 'No, and that is the input you should supply yourself before running it. This works out what is reachable; it cannot know that your grandmother speaks Cantonese or that your employer is opening an office in Warsaw. A language you have a reason for beats a cheaper one you do not, by a margin no hour figure reflects.',
      },
    ],
  },
  {
    slug: 'jlpt-hours',
    name: 'JLPT hours by level',
    question: 'How many hours to pass N3?',
    summary:
      'What the published estimates say, how far apart they are, and why nobody can narrow the range.',
    distinctBecause:
      'Exam-anchored rather than CEFR-anchored, and the answer is partly about the disagreement itself — public estimates for N3 run from roughly 600 to 1,700 hours.',
    intent:
      'Batch 4 in docs/KEYWORD-PULL.md, not yet pulled. Flagged there as potentially the sharpest page on the site if the volume is real.',
    status: 'blocked',
    blockedOn:
      'Keyword batch 4 (HSK/JLPT/TOPIK) not pulled, so priority is unknown. Separately, the hour figures need sourcing to a body that published them — JLPT itself publishes none.',
  },
  {
    slug: 'hsk-hours',
    name: 'HSK hours by level',
    question: 'How many hours to pass HSK 4?',
    summary:
      'The same treatment for Chinese, including the 2021 HSK 3.0 rewrite that made older estimates incomparable.',
    distinctBecause:
      'Different exam, different disagreement — HSK was restructured, so old and new level numbers do not map onto each other.',
    intent: 'Batch 4 in docs/KEYWORD-PULL.md, not yet pulled.',
    status: 'blocked',
    blockedOn: 'Same as jlpt-hours: keyword batch 4, plus sourcing.',
  },
];

const BY_SLUG = new Map(TOOLS.map((t) => [t.slug, t]));

export function getTool(slug: string): Tool | undefined {
  return BY_SLUG.get(slug);
}

/** Tools with a route. The only ones linked or submitted to search engines. */
export function liveTools(): Tool[] {
  return TOOLS.filter((t) => t.status === 'live');
}

/** Everything not yet built, for the roadmap section of the index. */
export function upcomingTools(): Tool[] {
  return TOOLS.filter((t) => t.status !== 'live');
}
