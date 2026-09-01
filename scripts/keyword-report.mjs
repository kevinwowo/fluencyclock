// Reads the SEMrush exports in keywords/ and prints what this site actually
// needs from them.
//
//   node scripts/keyword-report.mjs                 # every file, default clusters
//   node scripts/keyword-report.mjs --seed "jlpt"   # one ad-hoc cluster
//   node scripts/keyword-report.mjs --top 40        # deeper keyword listings
//   node scripts/keyword-report.mjs --file language # only matching filenames
//
// Why a script and not a spreadsheet: docs/KEYWORDS.md records conclusions
// ("the ranking cluster is 90,000/month", "the calculator has no search
// volume") that a future session has to be able to re-derive. A conclusion
// nobody can reproduce is the same thing this whole site argues against.
//
// Two export shapes turn up in keywords/ and they answer different questions:
//
//   Keyword Magic (Keyword,Intent,Volume,...)   — is there demand, and how hard
//   Organic Positions (Keyword,Position,...URL) — who holds it, and what have
//                                                 we not written at all
//
// The second one is what feeds the topic pool. A competitor's ranking URL is a
// page whose numeric claims can be traced; that tracing is the blog's whole
// brief (docs/CONTENT-PLAN.md).
//
// Volumes here are third-party-proxied SEMrush data, not a direct pull. Treat
// them as one significant figure, the same caveat docs/KEYWORDS.md carries.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';

const root = process.cwd();
const dir = join(root, 'keywords');

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? fallback : argv[i + 1];
};
const TOP = Number(flag('top', 20));
const FILE_FILTER = flag('file', null);
const AD_HOC_SEED = flag('seed', null);

// --- the clusters this site is built around --------------------------------
//
// Named after the page group each one feeds, not after the words. A cluster
// whose page group is "none" is a gap; that is the interesting column.

const CLUSTERS = [
  {
    id: 'ranking',
    feeds: '/hardest-languages-to-learn + /easiest-languages-to-learn',
    match: (k) =>
      /(hardest|easiest|most difficult|hard(est)? languages?|difficulty)/.test(k) &&
      /language/.test(k),
  },
  {
    id: 'scenario',
    feeds: '/how-long-to-learn/* (33 pages)',
    match: (k) => /how long|how many hours|how much time/.test(k),
  },
  {
    id: 'calculator',
    feeds: '/calculator + /tools/*',
    match: (k) => /calculator|calculate/.test(k),
  },
  {
    id: 'exams',
    feeds: 'none — blocked, see docs/KEYWORD-PULL.md batch 4',
    match: (k) => /\b(hsk|jlpt|topik|dele|delf|testdaf|ielts|toefl)\b/.test(k),
  },
  {
    id: 'sign-language',
    feeds: 'none — no citable hours data, see docs/KEYWORDS.md',
    match: (k) => /sign language|\basl\b/.test(k),
  },
  {
    id: 'frameworks',
    feeds: 'blog posts (cefr-levels-explained, no-ilr-cefr-crosswalk, ...)',
    match: (k) => /\b(cefr|ilr|actfl)\b/.test(k),
  },
];

// --- CSV ------------------------------------------------------------------
//
// Hand-rolled because SEMrush quotes the Trend column, which contains commas.
// A split(',') parse silently shifts every column after it, which looks like
// data rather than like a bug.

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else quoted = false;
      } else field += c;
      continue;
    }
    if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (c !== '\r') field += c;
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }

  const header = rows.shift() ?? [];
  return rows
    .filter((r) => r.length === header.length)
    .map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), r[i]])));
}

const num = (v) => {
  const n = Number(String(v ?? '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

// --- what the site already covers ------------------------------------------
//
// Read out of the source rather than restated here. A hard-coded copy of the
// slug list would drift the first time somebody adds a page, and drift in this
// direction reports a covered intent as a gap.

function slugsFrom(path, name) {
  const src = readFileSync(join(root, path), 'utf8');
  const block = src.match(new RegExp(`${name}\\s*=\\s*\\[([\\s\\S]*?)\\]`));
  if (!block) throw new Error(`could not find ${name} in ${path}`);
  return [...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

const SCENARIO_SLUGS = slugsFrom('src/content/scenarios/index.ts', 'SCENARIO_SLUGS');
const BLOG_POST_SLUGS = slugsFrom('src/content/posts/index.ts', 'BLOG_POST_SLUGS');

// Before asking "do we cover this?", ask "is this even our subject?".
//
// Skipping that gate is how the first version of this script reported 192 of
// studytogether.com's 290 keywords as already covered by this site. The word
// `study` is in the blog slug `why-self-study-stalls`, so "study spots near
// me" matched. A coverage check that fires on unrelated keywords does not
// merely add noise — it hides the real gaps behind a wall of false hits, and
// it hides the more useful finding, which is that the competitor is wrong.

const LANGUAGE_ALIASES = ['mandarin', 'asl', 'sign language', 'english'];
const LEARNING_WORDS =
  /\b(language|languages|linguist|fluent|fluency|bilingual|multilingual|polyglot|immersion|vocabulary|grammar|pronunciation|accent|cefr|ilr|actfl|hsk|jlpt|topik|dele|delf|duolingo|babbel|pimsleur|rosetta|italki|preply|busuu|anki|lingoda|memrise)\b/;

function isOurSubject(keyword) {
  const k = keyword.toLowerCase();
  if (LEARNING_WORDS.test(k)) return true;
  const names = [...SCENARIO_SLUGS.map((s) => s.replace(/-/g, ' ')), ...LANGUAGE_ALIASES];
  return names.some((n) => new RegExp(`\\b${n}\\b`).test(k));
}

// Generic words that happen to appear in a blog slug carry no signal about
// what the post is about. Matching on them is what produced the false hits.
const GENERIC = new Set([
  'study', 'start', 'where', 'which', 'thing', 'model', 'means', 'small',
  'lists', 'shape', 'words', 'route', 'faster', 'levels', 'related', 'actually',
  'hours', 'minutes', 'wrong', 'system', 'explained', 'children', 'adults',
]);
const BLOG_WORDS = new Set(
  BLOG_POST_SLUGS.flatMap((s) => s.split('-'))
    .filter((w) => w.length > 4 && !GENERIC.has(w))
);

// Only meaningful for keywords that passed isOurSubject(). Deliberately
// generous: a false "covered" costs one skipped idea, a false "gap" costs a
// whole wasted draft.
function coverage(keyword) {
  const k = keyword.toLowerCase();
  const lang = SCENARIO_SLUGS.find((s) =>
    new RegExp(`\\b${s.replace(/-/g, ' ')}\\b`).test(k)
  );
  if (lang && /how long|how many hours|hard|difficult|learn|take to/.test(k)) {
    return `/how-long-to-learn/${lang}`;
  }
  if (/hardest|easiest|most difficult/.test(k) && /language/.test(k)) {
    return '/hardest-languages-to-learn or /easiest-languages-to-learn';
  }
  const word = k.split(/\W+/).find((w) => BLOG_WORDS.has(w));
  if (word) return `blog (matched "${word}")`;
  return null;
}

// --- reports ---------------------------------------------------------------

const bar = (s) => `\n${s}\n${'─'.repeat(s.length)}`;
const pad = (s, n) => String(s).slice(0, n).padEnd(n);
const rpad = (s, n) => String(s).padStart(n);

function magicReport(rows, label) {
  const total = rows.reduce((a, r) => a + num(r.Volume), 0);
  console.log(bar(`${label} — Keyword Magic, ${rows.length} keywords, ${total.toLocaleString()}/mo total`));

  const clusters = AD_HOC_SEED
    ? [{ id: AD_HOC_SEED, feeds: '(ad hoc)', match: (k) => k.includes(AD_HOC_SEED.toLowerCase()) }]
    : CLUSTERS;

  for (const c of clusters) {
    const hits = rows.filter((r) => c.match(r.Keyword.toLowerCase()));
    if (!hits.length) {
      console.log(`\n  ${c.id}: 0 keywords  — nothing in this export`);
      console.log(`    feeds: ${c.feeds}`);
      continue;
    }
    hits.sort((a, b) => num(b.Volume) - num(a.Volume));
    const sum = hits.reduce((a, r) => a + num(r.Volume), 0);
    const head = hits[0];
    console.log(`\n  ${c.id}: ${hits.length} keywords, ${sum.toLocaleString()}/mo`);
    console.log(`    feeds: ${c.feeds}`);
    console.log(`    head:  "${head.Keyword}" ${num(head.Volume).toLocaleString()}/mo KD ${head['Keyword Difficulty'] || '?'}`);
    for (const r of hits.slice(0, TOP)) {
      console.log(
        `      ${pad(r.Keyword, 56)}${rpad(num(r.Volume).toLocaleString(), 9)}  KD ${rpad(r['Keyword Difficulty'] || '-', 3)}  ${r.Intent ?? ''}`
      );
    }
    if (hits.length > TOP) console.log(`      … ${hits.length - TOP} more (--top N)`);
  }
}

function positionsReport(rows, label) {
  const domain = (rows[0]?.URL ?? '').replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
  const traffic = rows.reduce((a, r) => a + num(r.Traffic), 0);
  console.log(bar(`${label} — Organic Positions for ${domain}, ${rows.length} keywords, ${Math.round(traffic).toLocaleString()} est. traffic/mo`));

  // Brand terms tell you nothing about content gaps — a competitor's own name
  // is not an intent we can compete for. studytogether.com's export was 81%
  // this, which is what made it useless here (docs/KEYWORDS.md).
  const brandWord = domain.split('.')[0];
  const brand = rows.filter((r) => r.Keyword.toLowerCase().replace(/\s/g, '').includes(brandWord));
  const brandTraffic = brand.reduce((a, r) => a + num(r.Traffic), 0);
  console.log(
    `  brand terms: ${brand.length} keywords, ${Math.round(brandTraffic).toLocaleString()} traffic ` +
      `(${traffic ? Math.round((brandTraffic / traffic) * 100) : 0}% of total)`
  );

  const ranked = rows
    .filter((r) => !brand.includes(r) && num(r.Position) <= 20)
    .sort((a, b) => num(b['Search Volume']) - num(a['Search Volume']));

  const onTopic = ranked.filter((r) => isOurSubject(r.Keyword));
  const offTopic = ranked.length - onTopic.length;
  const gaps = onTopic.filter((r) => !coverage(r.Keyword));

  console.log(
    `  non-brand, top 20: ${ranked.length} keywords — ` +
      `${offTopic} not about language learning, ` +
      `${onTopic.length - gaps.length} we cover, ${gaps.length} uncovered`
  );

  // The check that would have saved a wasted export. studytogether.com scored
  // 100% off-topic here: it sells virtual study rooms, not language courses.
  const offShare = ranked.length ? offTopic / ranked.length : 0;
  if (offShare > 0.7) {
    console.log('');
    console.log(`  ⚠  ${Math.round(offShare * 100)}% of this domain's non-brand rankings are outside language learning.`);
    console.log('     This is probably not a competitor for this site. Check before pulling more of it.');
    return;
  }

  if (!gaps.length) {
    console.log('\n  No uncovered on-topic intents.');
    return;
  }

  console.log(`\n  UNCOVERED (their URL is the page to trace numbers out of):`);
  for (const r of gaps.slice(0, TOP)) {
    console.log(
      `    ${pad(r.Keyword, 46)}${rpad(num(r['Search Volume']).toLocaleString(), 8)}  KD ${rpad(r['Keyword Difficulty'] || '-', 3)}  #${rpad(r.Position, 2)}`
    );
    console.log(`      ${r.URL}`);
  }
  if (gaps.length > TOP) console.log(`    … ${gaps.length - TOP} more (--top N)`);
}

// --- run -------------------------------------------------------------------

if (!existsSync(dir)) {
  console.error('No keywords/ directory. See keywords/README.md for what to pull.');
  process.exit(1);
}

const files = readdirSync(dir)
  .filter((f) => f.endsWith('.csv'))
  .filter((f) => !FILE_FILTER || f.includes(FILE_FILTER));

if (!files.length) {
  console.error(`No CSVs in keywords/${FILE_FILTER ? ` matching "${FILE_FILTER}"` : ''}. See keywords/README.md.`);
  process.exit(1);
}

console.log(`Site coverage read from source: ${SCENARIO_SLUGS.length} scenario pages, ${BLOG_POST_SLUGS.length} blog posts.`);
console.log('SEMrush data is third-party-proxied — one significant figure, not exact.');

for (const file of files) {
  const rows = parseCsv(readFileSync(join(dir, file), 'utf8'));
  if (!rows.length) {
    console.log(bar(`${file} — empty`));
    continue;
  }
  const label = basename(file);
  if ('URL' in rows[0] && 'Position' in rows[0]) positionsReport(rows, label);
  else if ('Volume' in rows[0]) magicReport(rows, label);
  else console.log(bar(`${label} — unrecognised export shape: ${Object.keys(rows[0]).join(', ')}`));
}

console.log('');
