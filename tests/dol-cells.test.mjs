// Every DOL box on the playground and REPL pages does what it says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { loadDol } from './load-dol.mjs';
import { runDol } from '../src/lib/dol/run.ts';
import { cells } from '../src/content/samples/cells.ts';

const dol = await loadDol();
for (const [name, cell] of Object.entries(cells)) {
  test(`cell: ${name}`, async () => {
    const r = await runDol(dol, cell.source, cell.prelude);
    assert.equal(r.status === 'ran' ? r.value : r.status, cell.expect, JSON.stringify(r));
  });
}

const src = new URL('../src/', import.meta.url);
const read = (f) => readFileSync(new URL(f, src), 'utf8');

test('pages take their DOL from the tested cells', () => {
  const pages = ['Playground.tsx', ...readdirSync(new URL('pages/dol/repl/', src)).map((f) => `repl/${f}`)];
  for (const p of pages) {
    const code = read(`pages/dol/${p}`);
    for (const [use] of code.matchAll(/<DOLRepl[\s\S]*?\/>/g)) assert.match(use, /cell=\{cells\.\w+\}/, p);
  }
});

test('nothing claims to be a mock evaluator', () => {
  for (const f of readdirSync(src, { recursive: true }).filter((f) => /\.tsx?$/.test(f))) {
    assert.doesNotMatch(read(f), /mock (dol )?evaluator/i, f);
  }
});
