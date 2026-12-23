// Every lesson sample does what its label says, with the compiler readers use.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { loadDol } from './load-dol.mjs';
import { runDol } from '../src/lib/dol/run.ts';
import { judge, parseSample } from '../src/lib/dol/sample.ts';
import { highlight } from '../src/lib/dol/highlight.ts';

const dol = await loadDol();
const samples = new URL('../src/content/samples/', import.meta.url);
const lessons = new URL('../src/content/tutorials/dol/', import.meta.url);
const names = readdirSync(samples, { recursive: true }).filter((f) => f.endsWith('.dol')).map((f) => f.slice(0, -4));

for (const name of names) {
  test(`sample: ${name}`, async () => {
    const { label, source, prelude } = parseSample(readFileSync(new URL(`${name}.dol`, samples), 'utf8'));
    assert.equal(judge(label, await runDol(dol, source, prelude), dol.dol_version()), null);
  });
}

test('lessons and pages show DOL only through tested samples, and every sample is used', () => {
  const used = new Set();
  for (const f of readdirSync(lessons).filter((f) => f.endsWith('.mdx'))) {
    const text = readFileSync(new URL(f, lessons), 'utf8');
    assert.doesNotMatch(text, /```dol/, `${f} has an untested DOL block`);
    for (const [, src] of text.matchAll(/<Dol src="([^"]+)" \/>/g)) {
      assert.ok(existsSync(new URL(`${src}.dol`, samples)), `${f}: no sample ${src}`);
      used.add(src);
    }
  }
  // Pages show samples too: every page sample lives under pages/.
  const pages = new URL('../src/pages/', import.meta.url);
  for (const f of readdirSync(pages, { recursive: true }).filter((f) => f.endsWith('.tsx'))) {
    for (const [, src] of readFileSync(new URL(f, pages), 'utf8').matchAll(/<Dol src="([^"]+)" \/>/g)) {
      assert.ok(existsSync(new URL(`${src}.dol`, samples)), `${f}: no sample ${src}`);
      used.add(src);
    }
  }
  assert.deepEqual(names.filter((n) => !used.has(n)), []);
});

test('judge: a label is wrong as soon as the compiler disagrees', () => {
  const ran = { status: 'ran', value: '42', type: 'i64', logs: [] };
  const error = { status: 'error', stage: 'compile', message: 'no', line: null };
  const needs = { kind: 'needs', release: '0.8.10' };
  assert.equal(judge({ kind: 'runs', value: '42' }, ran, '0.8.3'), null);
  assert.match(judge({ kind: 'runs', value: '41' }, ran, '0.8.3'), /should give 41/);
  assert.match(judge({ kind: 'runs', value: '42' }, error, '0.8.3'), /should give 42/);
  assert.equal(judge(needs, error, '0.8.9'), null);
  assert.match(judge(needs, error, '0.8.10'), /still fails/);
  assert.match(judge(needs, error, '0.9.0'), /still fails/);
  assert.match(judge(needs, ran, '0.8.9'), /works/);
  assert.equal(judge({ kind: 'planned' }, error, '0.9.0'), null);
  assert.match(judge({ kind: 'planned' }, ran, '0.9.0'), /works/);
  assert.equal(judge({ kind: 'planned', value: '41' }, ran, '0.9.0'), null);
  assert.match(judge({ kind: 'planned', value: '42' }, ran, '0.9.0'), /works/);
});

test('a sample without a label is refused', () => {
  assert.throws(() => parseSample('fun main() -> i64 { 1 }\n'), /not a sample label/);
});

test('highlight keeps the text and escapes it', () => {
  const html = highlight('let a = "<b>" // x < y\nVec<i64>');
  assert.equal(html.replace(/<\/?span[^>]*>/g, ''), 'let a = "&lt;b&gt;" // x &lt; y\nVec&lt;i64&gt;');
  assert.match(html, /<span class="dol-keyword">let<\/span>/);
});
