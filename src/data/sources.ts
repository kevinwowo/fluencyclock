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
    publisher: 'US Department of State, National Foreign Affairs Training Center',
    url: 'https://www.state.gov/national-foreign-affairs-training-center/foreign-language-training/',
    supports:
      'The current NFATC training timelines: a typical week is 23 class hours plus 17 hours of self-study, aimed at an integrated ILR 3 in Speaking and Listening. Category I lists 24–30 weeks; using the page\'s typical class week, this site derives 552–690 class hours. Categories II–IV print 828, 1,012 and 2,200.',
    verifiedAt: '2026-09-01',
  },
  stateFam3910: {
    id: 'stateFam3910',
    title: '3 FAM 3910 — Language Incentive Pay Program',
    publisher: 'US Department of State, Foreign Affairs Manual',
    url: 'https://fam.state.gov/fam/03fam/03fam3910.html',
    supports:
      'The separate current S-3/R-3 normal-course table: Spanish is 24 weeks, French 30, Category II 36, Category III 44 and Category IV 88. Its endpoint differs from the current NFATC integrated Speaking + Listening score, so the two tables must not be merged.',
    verifiedAt: '2026-09-01',
  },
  fsiCategories: {
    id: 'fsiCategories',
    title: 'FSI Language Difficulty Ranking',
    publisher: 'fsi-language-courses.org',
    url: 'https://www.fsi-language-courses.org/blog/fsi-language-difficulty/',
    supports:
      'A legacy five-category reproduction and its older 600 / 900 / 1,100 / 2,200 values. It is cited only to explain why older category labels and numbers still circulate, not as the model v2 baseline.',
    verifiedAt: '2026-08-08',
  },
  migakuHardest: {
    id: 'migakuHardest',
    title: 'Hardest Languages to Learn',
    publisher: 'Migaku',
    url: 'https://migaku.com/blog/language-fun/hardest-languages-to-learn',
    supports:
      'The traced downstream claim: the page gives 2,000–3,000 characters for basic literacy and 4,000–5,000 for comfortable reading, separately says about 2,000 Japanese kanji for basic literacy, and uses a six-to-nine Cantonese-tone range without explaining the counting convention. Cited as an example of circulation, not as evidence that the figures are correct.',
    verifiedAt: '2026-08-30',
  },
  babbelHardest: {
    id: 'babbelHardest',
    title: 'The 6 Hardest Languages for English Speakers to Learn',
    publisher: 'Babbel Magazine',
    url: 'https://www.babbel.com/en/magazine/6-hardest-languages-for-english-speakers-to-learn',
    supports:
      'A second downstream example saying Mandarin learners must memorise thousands of special characters, with its link leading to another language-learning blog rather than an official character standard. Cited only to establish how the unsourced claim circulates.',
    verifiedAt: '2026-08-30',
  },
  cambridgeHours: {
    id: 'cambridgeHours',
    title: 'Guided learning hours',
    publisher: 'Cambridge English',
    url: 'https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours',
    supports:
      'The cumulative shape between CEFR levels. Cambridge publishes guided-learning-hour bands for its English qualifications (A2 180–200, B1 350–400, B2 500–600, C1 700–800, C2 1,000–1,200). Our factors are normalised against C1 rather than fitted to every band; for example, 0.27 × the 750-hour C1 midpoint is 202.5, just above the A2 band.',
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
      'The current official N1–N5 page defines each level through reading and listening competence and contains no study-hour estimate.',
    verifiedAt: '2026-08-08',
  },
  kguJapaneseLevel: {
    id: 'kguJapaneseLevel',
    title: 'Japanese Language Level Assessment Standards',
    publisher: 'Kwansei Gakuin University, Center for International Education and Cooperation',
    url: 'https://ciec.kwansei.ac.jp/upload/%E6%97%A5%E6%9C%AC%E8%AA%9E%E8%83%BD%E5%8A%9B%E8%A9%95%E4%BE%A1.pdf',
    supports:
      'The university placement guide associates approximately 900 hours of study with an attained N1 / B2–C1 level. This is an institution-specific placement estimate, not a JLPT requirement.',
    verifiedAt: '2026-08-31',
  },
  cotoJlptHours: {
    id: 'cotoJlptHours',
    title: 'Study Hours Needed to Pass JLPT — Comparison by Level',
    publisher: 'Coto Japanese Academy',
    url: 'https://cotoacademy.com/study-hours-needed-pass-jlpt-comparison-levels/?noredirect=en-US',
    supports:
      'The school estimates N1 at about 2,150 hours for learners with kanji knowledge and 3,900–4,500 hours for learners without it, explicitly showing how learner background changes the estimate.',
    verifiedAt: '2026-08-31',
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
  l3Transfer2024: {
    id: 'l3Transfer2024',
    title: 'The effect of previously acquired languages on third language acquisition',
    publisher: 'Heliyon 10(4), original research (2024)',
    url: 'https://www.sciencedirect.com/science/article/pii/S2405844024022333',
    supports:
      'Empirical evidence that previously acquired languages can influence third-language processing, and that structural similarity mattered more than broad typological proximity in the tested tasks. It does not publish an hours-saved coefficient for any pair, so it supports the existence and complexity of transfer but not this site\'s 30% estimate.',
    verifiedAt: '2026-09-01',
  },
  hartshorne2018: {
    id: 'hartshorne2018',
    title:
      'A critical period for second language acquisition: Evidence from 2/3 million English speakers',
    publisher: 'Hartshorne, Tenenbaum & Pinker, Cognition 177 (2018)',
    url: 'https://doi.org/10.1016/j.cognition.2018.04.007',
    supports:
      'That the critical-period question is still actively studied at scale rather than settled. The DOI link still refuses an automated fetch, but the full text is open access via PubMed Central — see `hartshornePmc`, which is where the 17.4 threshold is actually read from.',
    verifiedAt: '2026-08-08',
    botBlocked: true,
  },
  eduhkCantoneseTones: {
    id: 'eduhkCantoneseTones',
    title: 'The Six Tones of Cantonese',
    publisher: 'Education University of Hong Kong, Cantonese corpus',
    url: 'https://corpus.eduhk.hk/cantonese/eng/chapter3/3-0.html',
    supports:
      'That the six/nine dispute is a counting convention, not a disagreement about the language: "There are six tones in Cantonese. Others list up to nine, even eleven" — the extra three derive from the Middle Chinese entering tone on /-p -t -k/ finals and are in complementary distribution with the six, "This is the reason Jyutping has six tones."',
    verifiedAt: '2026-08-31',
  },
  lshkJyutping: {
    id: 'lshkJyutping',
    title: 'The Jyutping Scheme',
    publisher: 'Linguistic Society of Hong Kong',
    url: 'https://lshk.org/jyutping-scheme/',
    supports:
      'The Jyutping romanisation scheme uses tone numbers 1 through 6. This supports the article\'s practical description of the six-tone numbering convention.',
    verifiedAt: '2026-08-31',
  },
  ebbinghaus1885: {
    id: 'ebbinghaus1885',
    title: 'Memory, Chapter III: The Method of Investigation',
    publisher: 'Hermann Ebbinghaus, in Classics in the History of Psychology (C. D. Green, York University)',
    url: 'https://psychclassics.yorku.ca/Ebbinghaus/memory3.htm',
    supports:
      'Ebbinghaus\'s method: nonsense syllables were chosen to reduce meaning and prior association, while he warned that the artificial material moved the experiment away from ordinary memory conditions.',
    verifiedAt: '2026-08-31',
  },
  ebbinghausSavings: {
    id: 'ebbinghausSavings',
    title: 'Memory, Chapter VII: Retention as a Function of the Time',
    publisher: 'Hermann Ebbinghaus, in Classics in the History of Psychology (C. D. Green, York University)',
    url: 'https://psychclassics.yorku.ca/Ebbinghaus/memory7.htm',
    supports:
      'The load-bearing measurement behind the article: Ebbinghaus compared the time required to learn and relearn the same series, defined the difference as work saved, and reported 33.7% savings after one day. He also cautioned that the results came from one individual under special conditions.',
    verifiedAt: '2026-08-31',
  },
  supermemoForgetting: {
    id: 'supermemoForgetting',
    title: 'Forgetting curve',
    publisher: 'SuperMemo Guru (P. Woźniak)',
    url: 'https://supermemo.guru/wiki/Forgetting_curve',
    supports:
      'How the forgetting curve is used inside a scheduling algorithm, by the person who built the best-known one — as a decay function fitted to repetition data, not as a fixed percentage that applies to any learner.',
    verifiedAt: '2026-08-31',
  },
  supermemoSpacedRepetition: {
    id: 'supermemoSpacedRepetition',
    title: 'Spaced repetition',
    publisher: 'SuperMemo Guru (P. Woźniak)',
    url: 'https://supermemo.guru/wiki/Spaced_repetition',
    supports:
      'That the 90% figure attached to spaced repetition is a requested-retention setting the scheduler aims at when choosing the next interval, not a measured outcome of using the method.',
    verifiedAt: '2026-08-31',
  },
  nationWaring1997: {
    id: 'nationWaring1997',
    title: 'Vocabulary size, text coverage and word lists',
    publisher: 'Nation & Waring, in Vocabulary: Description, Acquisition and Pedagogy (CUP)',
    url: 'https://www.lextutor.ca/research/nation_waring_97.html',
    supports:
      'A rough estimate of about 20,000 word families for a university graduate, the definition of a word family, and the authors\' warning that larger estimates often result from what is included and how a family is defined.',
    verifiedAt: '2026-08-31',
  },
  brysbaert2016: {
    id: 'brysbaert2016',
    title:
      'How Many Words Do We Know? Practical Estimates of Vocabulary Size Dependent on Word Definition, the Degree of Language Input and the Participant\'s Age',
    publisher: 'Brysbaert et al., Frontiers in Psychology 7 (2016), via PubMed Central',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4965448/',
    supports:
      'A within-study comparison of counting units: the average 20-year-old native speaker of American English was estimated to know 42,000 lemmas and 4,200 non-transparent multiword expressions, derived from 11,100 word families. The paper also says knowledge could be as shallow as knowing that a word exists.',
    verifiedAt: '2026-08-31',
  },
  bilingualDementiaReview: {
    id: 'bilingualDementiaReview',
    title:
      'Bilingualism, Dementia, and the Neurological Mechanisms in Between: The Need for a More Critical Look Into Dementia Subtypes',
    publisher: 'Yan-Yi Lee, Frontiers in Aging Neuroscience (Opinion, 2022)',
    url: 'https://www.frontiersin.org/journals/aging-neuroscience/articles/10.3389/fnagi.2022.872508/full',
    supports:
      'An opinion article summarising subtype results from two different clinic-record studies: Alladi 2013 reported group differences of 3.2 years for Alzheimer\'s, 6.0 for frontotemporal, 3.7 for vascular and a non-significant 2.3 for Lewy body dementia; Alladi 2017 separately reported 0.5 for semantic dementia. These are not one meta-analysis.',
    verifiedAt: '2026-08-31',
  },
  bilingualDementiaMeta2020: {
    id: 'bilingualDementiaMeta2020',
    title:
      'Bilingualism Is Associated with a Delayed Onset of Dementia but Not with a Lower Risk of Developing it: a Systematic Review with Meta-Analyses',
    publisher: 'Brini et al., Neuropsychology Review 30 (2020), via PubMed Central',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7089902/',
    supports:
      'The pooled observational results: Alzheimer\'s symptoms were reported 4.7 years later and dementia was diagnosed 3.3 years later among bilingual groups, while dementia risk was not significantly lower (OR 0.89, 95% CI 0.68–1.16). The diagnosis prediction interval was -1.9 to 8.5 years, showing substantial variation across settings.',
    verifiedAt: '2026-08-31',
  },
  bilingualAdvantageML: {
    id: 'bilingualAdvantageML',
    title:
      'Can Machines Find the Bilingual Advantage? Machine Learning Algorithms Find No Evidence to Differentiate Between Lifelong Bilingual and Monolingual Cognitive Profiles',
    publisher: 'Frontiers in Human Neuroscience, via PubMed Central',
    url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8019743/',
    supports:
      'A separate result on general cognitive profiles: classifiers could not distinguish 215 non-clinical lifelong bilingual and monolingual participants above chance. It did not measure dementia incidence or age at diagnosis.',
    verifiedAt: '2026-08-31',
  },
  hartshornePmc: {
    id: 'hartshornePmc',
    title:
      'A critical period for second language acquisition: Evidence from 2/3 million English speakers (open access)',
    publisher: 'Hartshorne, Tenenbaum & Pinker, Cognition 177 (2018), via PubMed Central',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6559801/',
    supports:
      'The 2018 paper\'s model-based estimate from 669,498 participants: grammar-learning ability remained high until about 17.4 before declining, native-speaker test performance approached its asymptote around 30, and its ultimate-attainment analyses estimated that native-level performance required starting by roughly age 10–12. Subsequent analyses disagree about whether there is one breakpoint.',
    verifiedAt: '2026-08-31',
  },
  criticalPeriodReplication2021: {
    id: 'criticalPeriodReplication2021',
    title:
      'More evidence from over 1.1 million subjects that the critical period for syntax closes in late adolescence',
    publisher: 'Chen & Hartshorne, Cognition 214 (2021)',
    url: 'https://www.sciencedirect.com/science/article/pii/S0010027721001256',
    supports:
      'An expanded analysis of more than 1.1 million participants using improved psychometric measurement and alternative models that supported a sharp decline in syntax-learning ability near the end of adolescence.',
    verifiedAt: '2026-08-31',
    botBlocked: true,
  },
  criticalPeriodReanalysis2022: {
    id: 'criticalPeriodReanalysis2022',
    title:
      'Critical Period Claim Revisited: Reanalysis of Hartshorne, Tenenbaum, and Pinker (2018) Suggests Steady Decline and Learner-Type Differences',
    publisher: 'van der Slik, Schepens, Bongaerts & van Hout, Language Learning 72 (2022)',
    url: 'https://onlinelibrary.wiley.com/doi/full/10.1111/lang.12470',
    supports:
      'The counter-analysis to a universal 17.4 breakpoint: continuous models fit monolinguals, bilinguals and early-immersion learners better; discontinuities appeared only for non-immersion and later-immersion learners at 18.6 and 19.0, which the authors interpreted as possible schooling effects.',
    verifiedAt: '2026-08-31',
    botBlocked: true,
  },
  chineseStandard2021: {
    id: 'chineseStandard2021',
    title: '教育部中外语言交流合作中心负责人就《国际中文教育中文水平等级标准》答记者问',
    publisher: "Ministry of Education, People's Republic of China",
    url: 'https://www.moe.gov.cn/jyb_xwfb/s271/202104/t20210402_524194.html',
    supports:
      'The 2021 standard introduced three bands and nine levels and took effect on 1 July 2021. The Ministry said HSK would be upgraded against it while preserving the stability of the existing six levels.',
    verifiedAt: '2026-08-31',
  },
  hsk2026Calendar: {
    id: 'hsk2026Calendar',
    title: '2026 Test Calendar',
    publisher: 'Chinese Testing International',
    url: 'https://admin.chinesetest.cn/gonewcontent.do?id=50278989',
    supports:
      'The official 2026 calendar lists HSK Levels 1–6 and HSK Levels 7–9 as separate test offerings, showing that the exam transition did not happen as a single replacement in 2021.',
    verifiedAt: '2026-08-31',
  },
  hsk30Pilot2026: {
    id: 'hsk30Pilot2026',
    title: 'HSK 3.0 Second Global Pilot Examination Notice',
    publisher: 'Chinese Testing International',
    url: 'https://www.chinesetest.cn/notice',
    supports:
      'The official notice calls the HSK 3.0 examination scheduled for 20 September 2026 the second global pilot and lists the pilot\'s Level 1–6 structure.',
    verifiedAt: '2026-08-31',
  },
  hskLevel4Official: {
    id: 'hskLevel4Official',
    title: 'HSK Level IV',
    publisher: 'Chinese Testing International',
    url: 'https://admin.chinesetest.cn/gosign.do?id=2&lid=828636',
    supports:
      'The official Level IV description specifies four semesters, two to four class hours per week and 1,200 commonly used words. It does not state a cumulative 300-hour total.',
    verifiedAt: '2026-08-31',
  },
  glottolog: {
    id: 'glottolog',
    title: 'Glottolog 5.3 — About Languoids',
    publisher: 'Max Planck Institute for Evolutionary Anthropology',
    url: 'https://glottolog.org/glottolog/glottologinformation',
    supports:
      'Glottolog 5.3 states: "Currently 2026-03-02 there are 7674 spoken L1 languages", classified into 246 families and 183 isolates. It defines the scope, publishes a language-identification decision procedure, calls the classification the editors\' best estimate, and warns that it changes as research improves.',
    verifiedAt: '2026-08-31',
  },
  cervantesAnuario: {
    id: 'cervantesAnuario',
    title: 'El español en el mundo. Anuario del Instituto Cervantes',
    publisher: 'Instituto Cervantes',
    url: 'https://cvc.cervantes.es/lengua/anuario/anuario_23/informes_ic/p01.htm',
    supports:
      'The 2023 report distinguishes nearly 500 million native speakers from 599,405,122 potential users. The larger total combines native speakers, limited-competence speakers and 23,035,198 learners; it is the near-600-million figure, not the 500-million figure, that is a sum of the three categories.',
    verifiedAt: '2026-08-31',
  },
  lingodaSpanishHours: {
    id: 'lingodaSpanishHours',
    title: 'Spanish language levels: A guide to the CEFR levels',
    publisher: 'Lingoda',
    url: 'https://www.lingoda.com/blog/en/spanish-language-levels/',
    supports:
      'The claim this post traces: "Reaching Spanish fluency levels takes around 1000 hours" appears without a source, beside a smaller estimate attributed to FSI. The same page carries a six-level table whose values closely track Cambridge English\'s published bands; the article labels that relationship as an inference, not proven provenance.',
    verifiedAt: '2026-08-30',
  },
  joyoKanji: {
    id: 'joyoKanji',
    title: '常用漢字表 (Table of characters for regular use)',
    publisher: 'Agency for Cultural Affairs, Japan — cabinet notice, 30 Nov 2010',
    url: 'https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/pdf/joyokanjihyo_20101130.pdf',
    supports:
      'The count 2,136, stated on page 1 of the table itself, and what the table is for: a 目安 (guide) for character use in laws, official documents, newspapers, magazines and broadcasting. Its own preface says it does not extend to specialist fields and is not a reading threshold.',
    verifiedAt: '2026-08-30',
  },
  tygfhzbNotice: {
    id: 'tygfhzbNotice',
    title: '国务院关于公布《通用规范汉字表》的通知 (State Council notice 国发〔2013〕23号)',
    publisher: "State Council of the People's Republic of China",
    url: 'https://www.gov.cn/zwgk/2013-08/19/content_2469793.htm',
    supports:
      'That the Table of General Standard Chinese Characters was issued 5 June 2013 and is structured in three tiers. The notice carries the structure and the date; the tier counts are on the Ministry of Education announcement cited alongside it.',
    verifiedAt: '2026-08-30',
  },
  moeCharTable: {
    id: 'moeCharTable',
    title: '国务院公布《通用规范汉字表》 共收录8105个汉字',
    publisher: "Ministry of Education, People's Republic of China",
    url: 'https://www.moe.gov.cn/jyb_xwfb/s5147/201308/t20130828_156388.html',
    supports:
      'The tier counts — 8,105 total, Tier 1 3,500, Tier 2 3,000, Tier 3 1,605 — and the fact that Tier 1 is named as the literacy standard for compulsory education (义务教育阶段的识字标准). This is the figure the repeated "2,000 characters for basic literacy" claim is measured against.',
    verifiedAt: '2026-08-30',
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
export const BASELINE_SOURCE_IDS = ['fsi'];

/**
 * Level pages. FSI supplies the absolute hours; Cambridge supplies only the
 * shape of the curve between levels, and the page says so. `fsiCategories` is
 * deliberately absent — the difficulty band is not what these pages argue.
 */
export const LEVEL_SOURCE_IDS = ['fsi', 'cambridgeHours'];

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
  tagalog: ['fsi'],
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
  'fsi-category-confusion': ['fsi', 'stateFam3910', 'fsiCategories'],
  'japanese-vs-chinese-difficulty': ['fsi', 'fsiCategories'],
  'cantonese-six-or-nine-tones': [
    'migakuHardest',
    'eduhkCantoneseTones',
    'lshkJyutping',
    'fsi',
    'fsiCategories',
  ],
  'ebbinghaus-measured-savings': ['ebbinghaus1885', 'ebbinghausSavings', 'supermemoForgetting'],
  'supermemo-ninety-percent-is-a-setting': [
    'supermemoSpacedRepetition',
    'supermemoForgetting',
    'ebbinghausSavings',
  ],
  'native-vocabulary-counting-methods': [
    'brysbaert2016',
    'nationWaring1997',
    'nation2006',
  ],
  'jlpt-nine-hundred-hours': [
    'jlpt',
    'kguJapaneseLevel',
    'cotoJlptHours',
  ],
  'hsk-levels-changed-underneath': [
    'chineseStandard2021',
    'hsk2026Calendar',
    'hsk30Pilot2026',
    'hskLevel4Official',
  ],
  'bilingualism-and-dementia': [
    'bilingualDementiaMeta2020',
    'bilingualDementiaReview',
    'bilingualAdvantageML',
  ],
  'critical-period-is-not-a-cliff': [
    'hartshornePmc',
    'criticalPeriodReplication2021',
    'criticalPeriodReanalysis2022',
    'snow1978',
  ],
  'how-many-languages-there-are': ['glottolog', 'fsi', 'fsiCategories'],
  'spanish-speaker-counts': ['cervantesAnuario', 'glottolog'],
  'thousand-hour-fluency-claim': [
    'lingodaSpanishHours',
    'cambridgeHours',
    'fsi',
  ],
  'character-counts-two-official-lists': [
    'migakuHardest',
    'babbelHardest',
    'joyoKanji',
    'moeCharTable',
    'tygfhzbNotice',
    'nation2006',
    'fsi',
  ],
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
  'related-language-head-start': ['fsi', 'l3Transfer2024'],
  'where-this-model-is-wrong': [
    'fsi',
    'stateFam3910',
    'fsiCategories',
    'cambridgeHours',
    'ilr',
  ],
  'immersion-how-much-faster': ['fsi', 'cambridgeHours'],
  'arabic-which-arabic': ['fsi', 'fsiCategories'],
  'streaks-measure-the-wrong-thing': ['fsi', 'cambridgeHours', 'ericsson1993'],
  'plateau-is-the-shape': ['cambridgeHours', 'fsi'],
  'what-a-tutor-actually-buys': ['fsi', 'cambridgeHours'],
  'hardest-language-lists-disagree': ['fsi', 'fsiCategories'],
  'what-unreachable-means': ['fsi', 'cambridgeHours'],
  'two-languages-at-once': ['fsi', 'l3Transfer2024'],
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
  'stateFam3910',
  'cambridgeHours',
  'ilr',
  'hsk',
  'l3Transfer2024',
];
