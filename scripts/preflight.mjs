// Pre-deploy checks. Run before every production deploy.
//
//   node scripts/preflight.mjs
//   node scripts/preflight.mjs --strict     # warnings become blockers
//
// Shaped after the launch-saas-production skill's preflight, but the checks
// are this project's, not a generic SaaS list. A launch script that verifies
// Stripe keys and Prisma migrations would pass on a site whose calculator
// silently grew an affiliate link — which is the failure that actually
// matters here.
//
// Three statuses. `blocker` stops a deploy. `warning` is a judgement call the
// operator has to make. `pass` is evidence, and the point of the script is
// producing evidence rather than a green tick.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const strict = process.argv.includes('--strict');
const results = [];
const add = (status, id, summary, detail) =>
  results.push({ status, id, summary, detail });

const read = (p) => readFileSync(join(root, p), 'utf8');
const has = (p) => existsSync(join(root, p));

function run(cmd, args) {
  try {
    return { ok: true, out: execFileSync(cmd, args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) };
  } catch (error) {
    return { ok: false, out: `${error.stdout ?? ''}${error.stderr ?? ''}` };
  }
}

// --- repository state ------------------------------------------------------

const git = run('git', ['status', '--porcelain']);
if (!git.ok) add('warning', 'git', 'Not a git repository, or git is unavailable');
else if (git.out.trim())
  add('warning', 'git-dirty', 'Working tree has uncommitted changes',
      `${git.out.trim().split('\n').length} file(s). Deploying from a dirty tree means the live version has no commit to roll back to.`);
else add('pass', 'git-clean', 'Working tree is clean');

const remote = run('git', ['remote', 'get-url', 'origin']);
if (remote.ok) add('pass', 'git-remote', `Remote: ${remote.out.trim()}`);
else add('warning', 'git-remote', 'No `origin` remote configured');

// A local build can succeed with an ignored source file that never reaches
// GitHub. That exact failure once left every Git-triggered Vercel deployment
// unable to resolve the database schema while direct local deploys worked.
const REQUIRED_TRACKED_FILES = ['src/config/db/schema.ts'];
const missingTracked = REQUIRED_TRACKED_FILES.filter(
  (file) => !run('git', ['ls-files', '--error-unmatch', file]).ok
);
if (missingTracked.length) {
  add(
    'blocker',
    'required-tracked',
    `${missingTracked.length} required source file(s) are not tracked`,
    missingTracked.join('\n       ')
  );
} else {
  add('pass', 'required-tracked', 'Required production source files are tracked');
}

// --- secrets never enter the repository -----------------------------------

const SECRET_PATTERNS = [
  [/\bsk_live_[A-Za-z0-9]{10,}/, 'Stripe live key'],
  [/\bre_[A-Za-z0-9]{20,}/, 'Resend key'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
  // Affiliate URLs carry the publisher id — the whole reason they live in env
  // and never in git. See CLAUDE.md.
  [/https?:\/\/[^\s"']*(?:impact|awin|shareasale|clickbank|admitad)[^\s"']*[?&](?:aff|pid|id|u)=/i, 'affiliate tracking URL'],
];
const SKIP = new Set(['node_modules', '.git', '.output', 'dist', '.vinxi', '.nitro', 'data']);
function* files(dir) {
  for (const entry of readdirSync(dir)) {
    if (SKIP.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) yield* files(full);
    else if (/\.(ts|tsx|js|mjs|json|mdx|md|jsonc|toml)$/.test(entry)) yield full;
  }
}
const leaks = [];
for (const file of files(root)) {
  if (relative(root, file).startsWith('scripts/preflight')) continue;
  const body = readFileSync(file, 'utf8');
  for (const [re, what] of SECRET_PATTERNS) {
    if (re.test(body)) leaks.push(`${relative(root, file)}: ${what}`);
  }
}
if (leaks.length) add('blocker', 'secrets', `${leaks.length} possible secret(s) in tracked files`, leaks.join('\n       '));
else add('pass', 'secrets', 'No secrets found in tracked files');

// --- launch blockers left in the source ------------------------------------

// Only src/. The docs and this script name the marker as a term, and a check
// that trips on its own documentation trains people to ignore it.
let todos = [];
for (const file of files(join(root, 'src'))) {
  if (readFileSync(file, 'utf8').includes('TODO(launch)')) todos.push(relative(root, file));
}
if (todos.length) add('blocker', 'todo-launch', `${todos.length} source file(s) still carry TODO(launch)`, todos.join('\n       '));
else add('pass', 'todo-launch', 'No TODO(launch) left in the source');

// --- deployment configuration ---------------------------------------------

const envName = has('.env.production') ? '.env.production' : has('.env') ? '.env' : null;
if (!envName) {
  add('blocker', 'env', 'No .env.production or .env found',
      'VITE_APP_URL at minimum. Without it every canonical, og:url and sitemap entry points at localhost.');
} else {
  const env = read(envName);
  const appUrl = env.match(/^VITE_APP_URL=(.+)$/m)?.[1]?.trim();
  if (!appUrl) add('blocker', 'env-app-url', `VITE_APP_URL missing from ${envName}`);
  else if (/localhost|127\.0\.0\.1/.test(appUrl)) add('blocker', 'env-app-url', `VITE_APP_URL is ${appUrl}`, 'Every canonical on 100 pages would point at localhost.');
  else if (appUrl.endsWith('/')) add('warning', 'env-app-url', `VITE_APP_URL has a trailing slash: ${appUrl}`, 'Produces double slashes in generated URLs.');
  else add('pass', 'env-app-url', `VITE_APP_URL = ${appUrl}`);

  const affiliate = [...env.matchAll(/^AFFILIATE_URL_([A-Z_]+)=(.*)$/gm)].filter(([, , v]) => v.trim());
  if (affiliate.length === 0)
    add('warning', 'affiliate', 'No affiliate URLs configured',
        'The site still works — /go falls back to each merchant\'s public page — but nothing can earn until at least one is set.');
  else add('pass', 'affiliate', `${affiliate.length} affiliate URL(s) configured`);
}


if (has('vercel.json')) add('pass', 'vercel-config', 'vercel.json present');
else add('blocker', 'vercel-config', 'vercel.json missing',
        'Needed for the www to apex redirect. Without it both hosts serve the same 100 pages.');

// The database is the check most likely to be forgotten and least likely to
// announce itself. Both writing routes swallow their own errors on purpose —
// a logging failure must never cost a click — so a misconfigured database
// produces a site that renders perfectly, redirects correctly, and records
// nothing. Nobody notices for weeks. Hence: block, do not warn.
if (envName) {
  const env = read(envName);
  const dbUrl = env.match(/^DATABASE_URL=(.+)$/m)?.[1]?.trim();

  if (!dbUrl)
    add('blocker', 'db-url', 'DATABASE_URL is not set',
        'outbound_clicks and subscribers would silently drop every write. The validation gates in docs/PRODUCT.md are unanswerable without that history.');
  else if (/^file:|^libsql:|\.turso\.io/.test(dbUrl))
    add('blocker', 'db-url', `DATABASE_URL is not a PostgreSQL URL: ${dbUrl.slice(0, 32)}…`,
        'The schema is pg dialect and the driver is Neon HTTP (D-012). A file: URL also has no persistent filesystem on serverless.');
  else if (!/^postgres(ql)?:\/\//.test(dbUrl))
    add('blocker', 'db-url', 'DATABASE_URL does not look like a PostgreSQL connection string',
        'Expected postgresql://… — copy it from the Neon dashboard.');
  else if (!/sslmode=require/.test(dbUrl))
    add('warning', 'db-ssl', 'DATABASE_URL has no sslmode=require',
        'Neon connection strings normally carry it. Check you copied the whole string.');
  else add('pass', 'db', `Database configured (${dbUrl.replace(/\/\/[^@]*@/, '//***@').slice(0, 52)}…)`);
}

// --- the checks that are specific to this site ----------------------------

const checks = run('pnpm', ['test']);
const testLine = checks.out.match(/Tests\s+(\d+) passed/);
if (checks.ok && testLine) add('pass', 'tests', `${testLine[1]} tests passed`);
else add('blocker', 'tests', 'Test suite failed', checks.out.split('\n').slice(-12).join('\n       '));

const types = run('pnpm', ['typecheck']);
add(types.ok ? 'pass' : 'blocker', 'typecheck', types.ok ? 'TypeScript clean' : 'TypeScript errors',
    types.ok ? undefined : types.out.split('\n').slice(-10).join('\n       '));

// --- report ---------------------------------------------------------------

const totals = results.reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] ?? 0) + 1 }), {});
console.log('\nFluencyClock preflight\n');
for (const r of results) {
  const tag = r.status === 'pass' ? 'PASS' : r.status === 'warning' ? 'WARN' : 'BLOCK';
  console.log(`[${tag}] ${r.summary}`);
  if (r.detail) console.log(`       ${r.detail}`);
}
console.log(`\n${totals.pass ?? 0} pass / ${totals.warning ?? 0} warning / ${totals.blocker ?? 0} blocker`);

const failed = (totals.blocker ?? 0) > 0 || (strict && (totals.warning ?? 0) > 0);
if (failed) console.log('\nNot ready to deploy.\n');
else console.log('\nReady. Deployment itself is run by a person — see docs/LAUNCH.md.\n');
process.exit(failed ? 1 : 0);
