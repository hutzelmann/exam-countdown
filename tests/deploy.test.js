// sw.js: the cache name follows the precached files.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root));
const sw = read('sw.js').toString();
const precache = [...sw.match(/const FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((f) => f !== './');

test('cache name matches the precached files', () => {
  const h = createHash('sha256');
  for (const f of [...precache].sort()) h.update(f + '\0').update(read(f)).update('\0');
  const want = `exam-countdown-${h.digest('hex').slice(0, 8)}`;
  const have = sw.match(/const CACHE = '([^']+)'/)[1];
  assert.equal(have, want, `a precached file changed: set CACHE in sw.js to '${want}'`);
});
