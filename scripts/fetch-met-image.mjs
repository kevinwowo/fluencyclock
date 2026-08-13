// Downloads one public-domain image from The Met and prints its registry entry.
//
//   node scripts/fetch-met-image.mjs <objectID> <local-id>
//   node scripts/fetch-met-image.mjs --search "roman inscription"
//
// Why a script rather than saving a file by hand: the licence check is the
// point. The Met's API reports `isPublicDomain` per object, and this refuses
// to write anything where that is false — so an image cannot end up in
// public/img/ without its licence having been machine-checked at download
// time, and the date of that check goes into the registry entry.
//
// Resizing uses macOS `sips`, same as scripts/build-og-images.mjs; this
// machine has no ImageMagick or PIL.

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, statSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'img');
const API = 'https://collectionapi.metmuseum.org/public/collection/v1';

/** Widest we ever render one of these. Retina is handled by 2x this. */
const TARGET_WIDTH = 1400;

async function json(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

async function search(query) {
  const { total, objectIDs } = await json(
    `${API}/search?q=${encodeURIComponent(query)}&hasImages=true`
  );
  console.log(`${total ?? 0} results\n`);
  for (const id of (objectIDs ?? []).slice(0, 12)) {
    try {
      const o = await json(`${API}/objects/${id}`);
      if (!o.isPublicDomain) continue;
      console.log(
        `${String(id).padEnd(8)} ${o.objectDate ?? '?'} — ${o.title}\n` +
          `         ${o.department} · ${o.objectURL}`
      );
    } catch {
      /* skip objects the API 404s on */
    }
  }
}

async function fetchOne(objectID, localId) {
  const o = await json(`${API}/objects/${objectID}`);

  // The whole reason this script exists. No override flag, deliberately.
  if (!o.isPublicDomain) {
    throw new Error(
      `Object ${objectID} ("${o.title}") is NOT public domain. Refusing.`
    );
  }
  const remote = o.primaryImage || o.primaryImageSmall;
  if (!remote) throw new Error(`Object ${objectID} has no image.`);

  mkdirSync(outDir, { recursive: true });
  const tmp = join(outDir, `.${localId}.download`);
  const out = join(outDir, `${localId}.jpg`);

  const res = await fetch(remote);
  if (!res.ok) throw new Error(`image ${res.status} for ${remote}`);
  writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));

  execFileSync('sips', [
    '--resampleWidth', String(TARGET_WIDTH),
    '-s', 'format', 'jpeg',
    '-s', 'formatOptions', '72',
    tmp, '--out', out,
  ], { stdio: 'ignore' });
  rmSync(tmp);

  const dims = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', out])
    .toString();
  const width = Number(dims.match(/pixelWidth:\s*(\d+)/)?.[1]);
  const height = Number(dims.match(/pixelHeight:\s*(\d+)/)?.[1]);
  const kb = Math.round(statSync(out).size / 1024);

  const today = new Date().toISOString().slice(0, 10);
  console.log(`\nWrote public/img/${localId}.jpg — ${width}x${height}, ${kb} KB\n`);
  console.log('Registry entry — fill in alt and caption, then paste into src/data/images.ts:\n');
  console.log(`  ${localId}: {
    id: '${localId}',
    file: '/img/${localId}.jpg',
    alt: 'TODO — describe what is visible, not what it means',
    caption: 'TODO — what it is, and why it is on this page',
    licence: 'cc0',
    credit: ${JSON.stringify(
      [o.artistDisplayName, o.title, o.objectDate, 'The Metropolitan Museum of Art']
        .filter(Boolean)
        .join(', ')
    )},
    sourceUrl: '${o.objectURL}',
    verifiedAt: '${today}',
    width: ${width},
    height: ${height},
  },`);
}

const [a, b] = process.argv.slice(2);
if (a === '--search') {
  await search(b);
} else if (a && b) {
  await fetchOne(a, b);
} else {
  console.error(
    'usage:\n  node scripts/fetch-met-image.mjs --search "roman inscription"\n' +
      '  node scripts/fetch-met-image.mjs <objectID> <local-id>'
  );
  process.exit(1);
}
