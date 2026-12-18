// The deploy list (.github/workflows/pages.yml), the precache list (sw.js) and the files on disk agree.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root));
const sw = read('sw.js').toString();
const precache = [...sw.match(/const FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((f) => f !== './');
const cp = read('.github/workflows/pages.yml').toString().match(/cp -r (.+) _site\//)[1].split(/\s+/);
const expand = (p) => (statSync(new URL(p, root)).isDirectory() ? readdirSync(new URL(p, root)).map((f) => `${p}/${f}`).flatMap(expand) : [p]);
const deployed = cp.flatMap(expand);
const NOT_PRECACHED = ['sw.js', '.nojekyll', 'LICENSE', 'fonts/OFL.txt', 'og-image.png'];

test('every deployed path exists', () => {
  for (const p of cp) assert.ok(existsSync(new URL(p, root)), p);
});

test('every precached file is deployed', () => {
  for (const f of precache) assert.ok(deployed.includes(f), `${f} is precached but not deployed`);
});

test('every deployed file is precached, except the known extras', () => {
  for (const f of deployed) assert.ok(precache.includes(f) || NOT_PRECACHED.includes(f), `${f} is deployed but not precached`);
});

test('the app loads only precached modules', () => {
  for (const f of readdirSync(new URL('js', root))) assert.ok(precache.includes(`js/${f}`), `js/${f}`);
});

test('cache name matches the precached files', () => {
  const h = createHash('sha256');
  for (const f of [...precache].sort()) h.update(f + '\0').update(read(f)).update('\0');
  const want = `exam-countdown-${h.digest('hex').slice(0, 8)}`;
  const have = sw.match(/const CACHE = '([^']+)'/)[1];
  assert.equal(have, want, `a precached file changed: set CACHE in sw.js to '${want}'`);
});
