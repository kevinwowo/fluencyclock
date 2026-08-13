/**
 * Citable sources, rendered on the pages that rely on them.
 *
 * The site's whole pitch is that it shows its working. Until now the working
 * lived only in code comments: `Provenance.sourceUrl` was populated across the
 * model and never reached a page, so a reader was asked to take "FSI's
 * published figures" on trust. Outbound citation is not a nice-to-have for a
 * site making that argument — it is the argument.
 *
 * RULES
 *
 * 1. Every URL here has been fetched and confirmed live. A citation pointing
 *    at a 404 is worse than no citation: it looks like sourcing and is not.
 *    `sources.test.ts` guards the shape; the URLs are re-checked by hand at
 *    each `verifiedAt`.
 * 2. `botBlocked` marks pages that 403 an automated fetch but load fine in a
 *    browser — publisher blogs and Zendesk help centres both do this. Recorded
 *    so a future check does not mistake bot blocking for a dead link.
 * 3. `supports` says what the source actually backs. If it does not back a
 *    specific claim we make, it does not belong here.
 */

export type Source = {
  id: string;
  title: string;
  publisher: string;
  url: string;
  /** What claim on this site the source actually supports. */
  supports: string;
  /** ISO date the URL was last confirmed to load. */
  verifiedAt: string;
  /**
   * True when an automated fetch is refused but a browser loads it. Not a
   * dead link — do not remove on the strength of a 403.
   */
  botBlocked?: boolean;
  /**
   * Why this source is cited over plain http. Set only when the host serves
   * no https at all and the document is a primary source worth the exception
   * — a link (unlike an embedded resource) is not blocked as mixed content,
   * but it is still a downgrade and has to be justified in writing.
   */
  httpOnlyBecause?: string;
};

export const SOURCES: Record<string, Source> = {
  fsi: {
    id: 'fsi',
    title: 'Foreign Language Training',
    publisher: 'US Department of State, Foreign Service Institute',
    url: 'https://www.state.gov/foreign-language-training/',
    supports:
      'The class-hour bands every estimate on this site starts from, and the definition of the proficiency they lead to (ILR Speaking-3 / Reading-3).',
    verifiedAt: '2026-08-08',
  },
  fsiCategories: {
    id: 'fsiCategories',
    title: 'FSI Language Difficulty Ranking',
    publisher: 'fsi-language-courses.org',
    url: 'https://www.fsi-language-courses.org/blog/fsi-language-difficulty/',
    supports:
      'Which languages sit in which band. The State Department publishes the categories as an image, so per-language assignment comes from independent reproductions that agree with each other and with the official hour bands.',
    verifiedAt: '2026-08-08',
  },
  cambridgeHours: {
    id: 'cambridgeHours',
    title: 'Guided learning hours',
    publisher: 'Cambridge English',
    url: 'https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours',
    supports:
      'The shape of the curve between CEFR levels. Cambridge publishes cumulative hours per level (A2 180–200, B1 350–400, B2 500–600, C1 700–800, C2 1,000–1,200); our level factors are normalised against the C1 band and every one lands inside its published range.',
    verifiedAt: '2026-08-08',
    botBlocked: true,
  },
  ilr: {
    id: 'ilr',
    title: 'ILR scale',
    publisher: 'Wikipedia',
    url: 'https://en.wikipedia.org/wiki/ILR_scale',
    supports:
      'That no official ILR-to-CEFR crosswalk exists. Published academic tables place ILR 3/3+ at C1; others put C1 nearer ILR 4. We take the lower reading, which makes our estimates the more conservative of the two.',
    verifiedAt: '2026-08-08',
  },
  hsk: {
    id: 'hsk',
    title: 'Zhongwen Shuiping Kaoshi (HSK)',
    publisher: 'Wikipedia',
    url: 'https://en.wikipedia.org/wiki/Zhongwen_Shuiping_Kaoshi',
    supports:
      "That Hanban's claimed one-to-one HSK-to-CEFR equivalence was rejected by CEFR bodies and is disputed by the German and French associations of Chinese-language teachers, who place old HSK 6 nearer B2–C1 than C2.",
    verifiedAt: '2026-08-08',
  },
  jlpt: {
    id: 'jlpt',
    title: 'JLPT N1–N5: Summary of Linguistic Competence Required',
    publisher: 'Japan Foundation / JEES',
    url: 'https://www.jlpt.jp/e/about/levelsummary.html',
    supports:
      'What each JLPT level certifies. The exam body describes competence, not study hours — the widely circulated hour figures per level come from schools and blogs, not from JLPT itself.',
    verifiedAt: '2026-08-08',
  },
  aslAappl: {
    id: 'aslAappl',
    title: 'ASL AAPPL — ACTFL assessment for American Sign Language',
    publisher: 'Language Testing International / ACTFL',
    url: 'https://www.languagetesting.com/asl-aappl',
    supports:
      'That ASL proficiency is measured against the ACTFL guidelines rather than by hours studied. This is the closest thing to a standard for ASL attainment, and it certifies performance — it publishes no hour figure at all.',
    verifiedAt: '2026-08-08',
  },
  actflGuidelines: {
    id: 'actflGuidelines',
    title: 'ACTFL Proficiency Guidelines',
    publisher: 'American Council on the Teaching of Foreign Languages',
    url: 'https://www.actfl.org/proficiency-guidelines-overview',
    supports:
      'The proficiency scale ASL is assessed on. Like CEFR and unlike FSI, it describes what a learner can do and deliberately makes no claim about how long getting there takes.',
    verifiedAt: '2026-08-13',
  },
  handspeakLevels: {
    id: 'handspeakLevels',
    title: 'ASL language proficiency levels',
    publisher: 'Handspeak',
    url: 'https://www.handspeak.com/learn/204/',
    supports:
      'That the level of an ASL course does not indicate a signer\'s proficiency, because course hours and content vary between institutions — which is precisely why no single hour figure for ASL can be sourced.',
    verifiedAt: '2026-08-13',
    botBlocked: true,
  },
  ericsson1993: {
    id: 'ericsson1993',
    title:
      'The Role of Deliberate Practice in the Acquisition of Expert Performance',
    publisher: 'Ericsson, Krampe & Tesch-Römer, Psychological Review 100(3)',
    url: 'https://www.researchgate.net/publication/224827585_The_Role_of_Deliberate_Practice_in_the_Acquisition_of_Expert_Performance',
    supports:
      'The study behind the "10,000 hours" claim. Its own figure for the best violinists is 7,410 hours by age 18, it is an average across a group with wide variation, and it concerns deliberate practice specifically rather than time spent.',
    verifiedAt: '2026-08-08',
    botBlocked: true,
  },
  macnamara2019: {
    id: 'macnamara2019',
    title:
      'The role of deliberate practice in expert performance: revisiting Ericsson, Krampe & Tesch-Römer (1993)',
    publisher: 'Macnamara & Maitra, Royal Society Open Science 6(8)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6731745/',
    supports:
      'The 2019 replication, which did not reproduce the original result. Its best violinists averaged 8,224 hours by age 18 and its good violinists 9,844 — more practice in the lower group. Explained variance fell from 48% to 26%.',
    verifiedAt: '2026-08-08',
  },
  ericssonReply: {
    id: 'ericssonReply',
    title:
      'Malcolm Gladwell got us wrong: our research was key to the 10,000-hour rule, but here is what got oversimplified',
    publisher: 'Anders Ericsson and Robert Pool, in Salon',
    url: 'https://www.salon.com/2016/04/10/malcolm_gladwell_got_us_wrong_our_research_was_key_to_the_10000_hour_rule_but_heres_what_got_oversimplified/',
    supports:
      "The original author's own account of what the rule got wrong: that 10,000 was an average rather than a threshold, that variation within the group was substantial, and that Gladwell did not distinguish deliberate practice from time spent.",
    verifiedAt: '2026-08-08',
  },
  duolingoStudy: {
    id: 'duolingoStudy',
    title: 'Duolingo Effectiveness Study — Final Report',
    publisher: 'Vesselinov & Grego (2012), hosted by Duolingo',
    url: 'http://static.duolingo.com/s3/DuolingoReport_Final.pdf',
    httpOnlyBecause:
      'The host serves no https — the TLS handshake fails outright, checked 2026-08-08. This is the primary document behind the claim the post examines, so citing the critique without it would be worse than the downgrade.',
    supports:
      'The origin of the "34 hours equals one university semester" claim, and its own reported range of 26–49 hours. The endpoint measured is a WebCAPE placement score of 270 — the threshold for entering second-semester Spanish — not a proficiency assessment.',
    verifiedAt: '2026-08-08',
  },
  krashenDuolingo: {
    id: 'krashenDuolingo',
    title: 'Does Duolingo "Trump" University-Level Language Learning?',
    publisher: 'Stephen Krashen',
    url: 'https://sdkrashen.com/content/articles/krashen-does-duolingo-trump.pdf',
    supports:
      'That the study has a substantive published critique from a named applied linguist. Cited for its existence — we could not extract its text in this environment and so do not paraphrase its arguments.',
    verifiedAt: '2026-08-08',
  },
  snow1978: {
    id: 'snow1978',
    title:
      'The Critical Period for Language Acquisition: Evidence from Second Language Learning',
    publisher: 'Snow & Hoefnagel-Höhle, Child Development (1978)',
    url: 'https://doi.org/10.2307/1128751',
    supports:
      'English speakers of several ages learning Dutch after moving to the Netherlands. Over the first months the adolescents and adults progressed fastest and the youngest children slowest — the finding that contradicts the folk belief about children.',
    verifiedAt: '2026-08-08',
    botBlocked: true,
  },
  ageEffectsReview: {
    id: 'ageEffectsReview',
    title: 'A Conceptual Review of Age Effect on L2 Acquisition',
    publisher: 'ERIC (EJ1139050)',
    url: 'https://files.eric.ed.gov/fulltext/EJ1139050.pdf',
    supports:
      'That the initial-rate advantage for older learners and the long-run advantage for younger ones are both reported across the literature, rather than being one study\'s result.',
    verifiedAt: '2026-08-08',
  },
  hartshorne2018: {
    id: 'hartshorne2018',
    title:
      'A critical period for second language acquisition: Evidence from 2/3 million English speakers',
    publisher: 'Hartshorne, Tenenbaum & Pinker, Cognition 177 (2018)',
    url: 'https://doi.org/10.1016/j.cognition.2018.04.007',
    supports:
      'That the critical-period question is still actively studied at scale rather than settled. Cited here for its existence and size; we do not quote a threshold from it, because we could not retrieve the abstract to check one.',
    verifiedAt: '2026-08-08',
    botBlocked: true,
  },
  nation2006: {
    id: 'nation2006',
    title: 'How large a vocabulary is needed for reading and listening?',
    publisher: 'I.S.P. Nation, Canadian Modern Language Review 63(1), 59–82',
    url: 'https://www.lextutor.ca/cover/papers/nation_2006.pdf',
    supports:
      'The vocabulary size behind unassisted comprehension: at the 98% text-coverage threshold, 8,000–9,000 word families for written English and 6,000–7,000 for spoken. This is the figure the widely repeated "3,000 words is fluent" claim is measured against.',
    verifiedAt: '2026-08-08',
  },
  nle: {
    id: 'nle',
    title: 'What is the National Latin Exam?',
    publisher: 'National Latin Exam / American Classical League',
    url: 'https://www.nle.org/what-is-the-national-latin-exam',
    supports:
      'That Latin attainment is measured by reading and written comprehension across eight exam levels, and that the body running the largest such exam states no number of study hours for any of them.',
    verifiedAt: '2026-08-08',
  },
  aclStandards: {
    id: 'aclStandards',
    title: 'Standards for Classical Language Learning (2017)',
    publisher: 'American Classical League / Society for Classical Studies',
    url: 'https://www.aclclassics.org/Portals/0/Site%20Documents/Publications/Standards_for_Classical_Language_Learning_2017%20FINAL.pdf',
    supports:
      'The proficiency framework Latin is taught and assessed against in the US. Like ACTFL and CEFR, it describes what a learner can do and sets no hour figure.',
    verifiedAt: '2026-08-08',
  },
  rid: {
    id: 'rid',
    title: 'Registry of Interpreters for the Deaf',
    publisher: 'RID',
    url: 'https://rid.org/',
    supports:
      'The certification path for professional ASL interpreting — the closest thing ASL has to a defined professional endpoint, reached through degree programmes and assessed performance rather than a stated number of study hours.',
    verifiedAt: '2026-08-08',
  },
};

export function getSource(id: string): Source | undefined {
  return SOURCES[id];
}

export function listSources(ids: string[]): Source[] {
  return ids
    .map((id) => SOURCES[id])
    .filter((s): s is Source => s !== undefined);
}

/** Sources every page that quotes an hour figure rests on. */
export const BASELINE_SOURCE_IDS = ['fsi', 'fsiCategories'];

/**
 * For languages FSI does not cover, keyed by scenario slug.
 *
 * Per-slug rather than one shared list: these were briefly pooled, and the
 * Latin page came out citing the Registry of Interpreters for the Deaf. What
 * stands in for FSI is specific to the language — there is no generic
 * "no baseline" bibliography.
 *
 * A page with `unmodelled: true` and no entry here renders no sources at all,
 * which is the safe failure. `scenarios.test.ts` requires the entry.
 */
export const NO_BASELINE_SOURCE_IDS: Record<string, string[]> = {
  'sign-language': ['aslAappl', 'actflGuidelines', 'handspeakLevels', 'rid'],
  latin: ['nle', 'aclStandards'],
};

/** Sources for an unmodelled scenario, or none if the slug is unregistered. */
export function noBaselineSourceIds(slug: string): string[] {
  return NO_BASELINE_SOURCE_IDS[slug] ?? [];
}

/**
 * Per-post source lists. Blog posts trace a specific claim, so their citations
 * are the evidence for that claim and belong to the post rather than to a
 * shared pool — the same lesson as NO_BASELINE_SOURCE_IDS, which was flat once
 * and put a Deaf-interpreting body on the Latin page.
 */
export const POST_SOURCE_IDS: Record<string, string[]> = {
  'ten-thousand-hours': [
    'ericsson1993',
    'macnamara2019',
    'ericssonReply',
    'fsi',
  ],
  'fifteen-minutes-a-day': ['fsi', 'cambridgeHours', 'ericsson1993'],
  'app-only-ceiling': ['fsi', 'cambridgeHours'],
  'fsi-category-confusion': ['fsi', 'fsiCategories'],
  'japanese-vs-chinese-difficulty': ['fsi', 'fsiCategories'],
  'no-ilr-cefr-crosswalk': ['fsi', 'ilr', 'cambridgeHours'],
  'writing-system-is-the-small-part': ['fsi', 'fsiCategories'],
  'why-self-study-stalls': ['fsi', 'cambridgeHours'],
  'hsk-cefr-dispute': ['hsk', 'fsi', 'cambridgeHours'],
  'cefr-levels-explained': ['cambridgeHours', 'fsi', 'actflGuidelines'],
  'dutch-easiest-and-hardest': ['fsi', 'fsiCategories'],
  'the-free-route': ['fsi', 'cambridgeHours'],
  'buy-once-or-subscribe': ['fsi', 'cambridgeHours'],
  'fsi-600-hours-misquoted': ['fsi', 'fsiCategories', 'ilr'],
  'listening-is-the-time-sink': ['fsi', 'nle', 'aclStandards'],
  'related-language-head-start': ['fsi', 'fsiCategories'],
  'where-this-model-is-wrong': ['fsi', 'cambridgeHours', 'ilr'],
  'immersion-how-much-faster': ['fsi', 'cambridgeHours'],
  'arabic-which-arabic': ['fsi', 'fsiCategories'],
  'streaks-measure-the-wrong-thing': ['fsi', 'cambridgeHours', 'ericsson1993'],
  'plateau-is-the-shape': ['cambridgeHours', 'fsi'],
  'what-a-tutor-actually-buys': ['fsi', 'cambridgeHours'],
  'hardest-language-lists-disagree': ['fsi', 'fsiCategories'],
  'what-unreachable-means': ['fsi', 'cambridgeHours'],
  'two-languages-at-once': ['fsi', 'fsiCategories'],
  'cantonese-is-not-a-dialect': ['fsi', 'fsiCategories'],
  'duolingo-34-hours': ['duolingoStudy', 'krashenDuolingo', 'cambridgeHours', 'fsi'],
  'adults-vs-children': ['snow1978', 'ageEffectsReview', 'hartshorne2018', 'fsi'],
  'how-many-words-fluent': ['nation2006', 'cambridgeHours', 'fsi'],
  'fluent-has-no-definition': [
    'fsi',
    'cambridgeHours',
    'ilr',
    'hsk',
    'jlpt',
    'actflGuidelines',
  ],
};

export function postSourceIds(slug: string): string[] {
  return POST_SOURCE_IDS[slug] ?? [];
}

/** Everything the estimate model rests on, for /how-we-test. */
export const MODEL_SOURCE_IDS = [
  'fsi',
  'fsiCategories',
  'cambridgeHours',
  'ilr',
  'hsk',
];
