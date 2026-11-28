import { readFileSync } from 'node:fs';
// Post-deploy verification against a live origin.
//
//   node scripts/smoke.mjs --base-url=https://fluencyclock.com
//   node scripts/smoke.mjs --base-url=https://fluencyclock.com --strict
//
// A local build passing is not evidence that the deployed site is correct.
// This crawls the live sitemap and checks the things that would be expensive
// to discover from search-console data three weeks later: canonicals pointing
// at the wrong host, an affiliate link on a page that must not have one, a
// Chinese alternate on a page with no Chinese.

import { argv } from 'node:process';

const arg = (name, fallback) => {
  const hit = argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const base = (arg('base-url') ?? '').replace(/\/$/, '');
const strict = argv.includes('--strict');
if (!base) {
  console.error('Usage: node scripts/smoke.mjs --base-url=https://example.com [--strict]');
  process.exitCode = 2;
  throw new Error('missing --base-url');
}

const checks = [];
const add = (status, summary, detail) => checks.push({ status, summary, detail });

async function get(path) {
  const res = await fetch(base + path, { redirect: 'manual' });
  const body = res.status >= 300 && res.status < 400 ? '' : await res.text();
  return { status: res.status, location: res.headers.get('location'), body };
}

const CONTENT = /^\/(how-long-to-learn|blog|tools)(\/|$)|^\/(calculator|hardest-languages-to-learn|easiest-languages-to-learn|how-we-test|about)$/;
// Read from the source of truth rather than restating it. This was a copy
// of TRANSLATED_PATHS, and when /contact and /editorial-policy were
// translated the copy kept failing a correct deployment six times over.
// smoke.mjs runs under plain node and cannot import TypeScript, so it parses
// the literal out of the file.
const TRANSLATED = (() => {
  const src = readFileSync(new URL('../src/lib/urls.ts', import.meta.url), 'utf8');
  const body = src.match(/TRANSLATED_PATHS = new Set\(\[([\s\S]*?)\]\)/)?.[1];
  if (!body) throw new Error('smoke: could not read TRANSLATED_PATHS from src/lib/urls.ts');
  return new Set([...body.matchAll(/'([^']+)'/g)].map((m) => m[1]));
})();

try {
  // Sitemap first — it is the list of what the site claims to have.
  const sm = await get('/sitemap.xml');
  if (sm.status !== 200) {
    add('fail', `sitemap.xml returned ${sm.status}`);
  } else {
    const locs = [...sm.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const offHost = locs.filter((l) => !l.startsWith(base));
    add(offHost.length ? 'fail' : 'pass',
        `sitemap lists ${locs.length} URLs`,
        offHost.length ? `${offHost.length} point at another host, e.g. ${offHost[0]}` : undefined);

    const paths = locs.map((l) => l.replace(/^https?:\/\/[^/]+/, ''));
    let affiliateLeaks = 0, badCanonical = 0, falseAlternate = 0, badTranslated = 0, notOk = 0, noCard = 0;

    for (const path of paths) {
      const page = await get(path);
      if (page.status !== 200) { notOk++; add('fail', `${path} returned ${page.status}`); continue; }
      const html = page.body;

      const go = (html.match(/href="\/go\//g) ?? []).length;
      if (CONTENT.test(path) && go > 0) { affiliateLeaks++; add('fail', `${path} carries ${go} affiliate link(s)`, 'Content and tool pages must have none — see CLAUDE.md.'); }
      if (/^\/courses\/[a-z-]+$/.test(path) && go !== 1) { affiliateLeaks++; add('fail', `${path} has ${go} affiliate links, expected exactly 1`); }

      const canonical = html.match(/rel="canonical"[^>]*href="([^"]+)"/)?.[1];
      if (!canonical || !canonical.startsWith(base)) { badCanonical++; add('fail', `${path} canonical is ${canonical ?? 'missing'}`); }

      const sourcePath = path === '/zh' ? '/' : path.replace(/^\/zh/, '');
      if (!TRANSLATED.has(sourcePath) && /hrefLang="zh"|hreflang="zh"/.test(html)) {
        falseAlternate++;
        add('fail', `${path} declares a Chinese alternate it does not have`);
      }
      if (path.startsWith('/zh') && !TRANSLATED.has(sourcePath)) {
        badTranslated++;
        add('fail', `${path} is listed as Chinese but has no translated content`);
      }
      if (TRANSLATED.has(sourcePath)) {
        const hasEn = /hrefLang="en"|hreflang="en"/.test(html);
        const hasZh = /hrefLang="zh"|hreflang="zh"/.test(html);
        if (!hasEn || !hasZh) {
          badTranslated++;
          add('fail', `${path} is missing reciprocal en/zh alternates`);
        }
        // The tags can all be right while the page itself is English. That
        // is exactly how /zh/privacy-policy shipped: correct hreflang, correct
        // sitemap entry, lang="en", zero Chinese characters. Check what was
        // served, not what was declared.
        if (path.startsWith('/zh')) {
          const cjk = (html.match(/[\u4e00-\u9fff]/g) || []).length;
          if (!/<html[^>]*lang="zh/.test(html) || cjk < 100) {
            badTranslated++;
            add('fail', `${path} is declared Chinese but served in English`,
                `lang=${(html.match(/<html[^>]*lang="([^"]+)"/) || [])[1]}, ${cjk} CJK characters`);
          }
        }
      }

      if (!/property="og:image"/.test(html)) { noCard++; add('fail', `${path} has no og:image`); }
    }

    if (!affiliateLeaks) add('pass', 'Affiliate boundary intact across every page');
    if (!badCanonical) add('pass', `Every canonical points at ${base}`);
    if (!falseAlternate) add('pass', 'No page claims a translation it does not have');
    if (!badTranslated) add('pass', 'Translated pages have reciprocal en/zh alternates');
    if (!noCard) add('pass', 'Every page has a social card');
    if (!notOk) add('pass', `All ${paths.length} pages returned 200`);
  }

  // robots.txt must point at this host's sitemap, or nothing gets crawled.
  const robots = await get('/robots.txt');
  if (robots.status !== 200) add('fail', `robots.txt returned ${robots.status}`);
  else if (!robots.body.includes(`${base}/sitemap.xml`)) add('fail', 'robots.txt does not reference this host\'s sitemap', robots.body.trim().slice(0, 120));
  else add('pass', 'robots.txt points at the sitemap');

  // /results must stay out of the index: one URL per parameter combination.
  const results = await get('/results?lang=es&to=B2&via=tutor');
  if (results.status !== 200) add('fail', `/results returned ${results.status}`);
  else if (!/noindex/.test(results.body)) add('fail', '/results is indexable', 'Every parameter combination would become a separate thin URL.');
  else add('pass', '/results is noindex');

  // The tracking redirect is the revenue path. A 200 means it rendered a page
  // instead of redirecting, which earns nothing.
  const go = await get('/go/babbel');
  if (go.status === 302 || go.status === 301) add('pass', `/go/babbel redirects (${go.status})`);
  else add('fail', `/go/babbel returned ${go.status}, expected a redirect`);

  // The calculator fingerprint has to survive /results → /courses → /go, or
  // outbound_clicks.profile is empty and the validation gate in
  // docs/PRODUCT.md ("conversions came from at least two query clusters")
  // cannot be evaluated.
  //
  // This is checked here rather than in a unit test because the way it broke
  // was a build setting, not code: prerendering /courses/* baked the HTML at
  // build time, when no request and no `?p=` exist. Every unit test stayed
  // green — they assert the link exists and that content pages carry no /go,
  // both of which remained true. Only a request to the deployed site with a
  // fingerprint on it can tell the difference.
  const probe = 'smoke-probe-1';
  const course = await get(`/courses/babbel?p=${probe}`);
  const goHref = course.body.match(/href="(\/go\/babbel[^"]*)"/)?.[1] ?? '';
  if (course.status !== 200) add('fail', `/courses/babbel returned ${course.status}`);
  else if (!goHref) add('fail', '/courses/babbel has no /go link at all');
  else if (goHref.includes(`p=${probe}`)) add('pass', 'Calculator fingerprint survives into the /go link');
  else add('fail', 'The calculator fingerprint is dropped on the course page',
           `Got ${goHref} — expected it to carry p=${probe}. Most likely /courses/* is being prerendered; it must be server-rendered.`);

} catch (error) {
  add('fail', 'Smoke run aborted', String(error));
}

const totals = checks.reduce((a, c) => ({ ...a, [c.status]: (a[c.status] ?? 0) + 1 }), {});
console.log(`\nSmoke test — ${base}\n`);
for (const c of checks) {
  console.log(`[${c.status === 'pass' ? 'PASS' : 'FAIL'}] ${c.summary}`);
  if (c.detail) console.log(`       ${c.detail}`);
}
console.log(`\n${totals.pass ?? 0} pass / ${totals.fail ?? 0} fail`);
process.exitCode = (totals.fail ?? 0) > 0 ? 1 : 0;
