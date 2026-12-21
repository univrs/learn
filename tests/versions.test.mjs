// The site shows one DOL version: the compiler it runs (src/lib/dol/version.ts).
// A hand-typed version older than that compiler is a page that wasn't updated
// with it, so the test fails until someone re-checks the sentence. Release
// promises ("needs 0.9.0") are newer, so they pass until the release arrives.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const info = JSON.parse(readFileSync(new URL('../src/vendor/vudo/build-info.json', import.meta.url), 'utf8'));
const current = info.dol_version.split('.').map(Number);
const older = (v) => { const i = v.findIndex((n, k) => n !== current[k]); return i >= 0 && v[i] < current[i]; };

// Pages that record history on purpose.
const HISTORY = new Set(['pages/Roadmap.tsx', 'components/MilestoneTracker.tsx']);
const src = new URL('../src/', import.meta.url);
const files = readdirSync(src, { recursive: true })
  .filter((f) => /\.(tsx|ts|mdx)$/.test(f) && !f.startsWith('vendor/') && !HISTORY.has(f));

test('no page names an older DOL version than the one the site runs', () => {
  const stale = [];
  for (const f of files) {
    readFileSync(new URL(f, src), 'utf8').split('\n').forEach((line, i) => {
      for (const m of line.matchAll(/(?<!Since )\b(?:v|DOL |needs )(\d+)\.(\d+)\.(\d+)\b/g)) {
        if (older(m.slice(1, 4).map(Number))) stale.push(`${f}:${i + 1}: ${m[0]}`);
      }
      if (/\d,\d{3} (?:tests|passing)/i.test(line)) stale.push(`${f}:${i + 1}: hand-typed test count`);
    });
  }
  assert.deepEqual(stale, []);
});
