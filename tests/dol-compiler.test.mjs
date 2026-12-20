// The copied DOL compiler is exactly the pinned one. Run: npm run test:unit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { loadDol } from './load-dol.mjs';

const dir = new URL('../src/vendor/vudo/', import.meta.url);
const json = (f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));

test('every copied file matches its checksum', () => {
  const lock = json('lock.json');
  assert.match(lock.commit, /^[0-9a-f]{40}$/);
  assert.equal(Object.keys(lock.files).length, 5);
  for (const [name, sha] of Object.entries(lock.files)) {
    assert.equal(createHash('sha256').update(readFileSync(new URL(name, dir))).digest('hex'), sha, name);
  }
});

test('the compiler reports the version in build-info.json', async () => {
  assert.equal((await loadDol()).dol_version(), json('build-info.json').dol_version);
});
