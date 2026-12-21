// The learning path's list is consistent: every lesson exists, nothing repeats,
// and a stage that isn't open says why.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { stages } from '../src/content/path.ts';

test('the path has the eight approved stages, in order', () => {
  assert.deepEqual(stages.map((s) => s.title), [
    'Play', 'Speak DOL', 'Build a world', 'Publish and run on the mesh',
    'Record and replay', 'Rules that hold', 'Norms and possible worlds', 'Make it yours',
  ]);
});

test('every path lesson has its lesson file, and none repeats', () => {
  const seen = new Set();
  for (const stage of stages) for (const lesson of stage.lessons) {
    assert.ok(existsSync(new URL(`../src/content/tutorials/${lesson.dir ?? 'dol'}/${lesson.slug}.mdx`, import.meta.url)), `${stage.slug}: no ${lesson.slug}.mdx`);
    assert.ok(!seen.has(lesson.slug), `${lesson.slug} appears twice`);
    seen.add(lesson.slug);
  }
});

test('Speak DOL teaches genes, types and rules before functions', () => {
  const speak = stages.find((s) => s.slug === 'speak-dol').lessons.map((l) => l.slug);
  assert.deepEqual(speak, ['001-hello-dol', '002-values-types', '006-traits-constraints', '003-functions', '004-control-flow', '008-modules-imports']);
});

test('a stage that is not open has something to point at, or says what opens it', () => {
  for (const s of stages) {
    if (s.status.kind === 'gate') assert.match(s.status.opensWhen, /phase/i, s.slug);
    if (s.status.kind === 'elsewhere') assert.ok(s.links.length > 0, s.slug);
    if (s.status.kind === 'open') assert.ok(s.lessons.length + s.links.length > 0, s.slug);
  }
});

test('lessons no longer hard-code their own next and previous links', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const dir = new URL('../src/content/tutorials/dol/', import.meta.url);
  for (const f of readdirSync(dir).filter((f) => /^\d{3}-.*\.mdx$/.test(f))) {
    const text = readFileSync(new URL(f, dir), 'utf8');
    assert.doesNotMatch(text, /## Next Steps|href="\/dol\/tutorials\//, f);
  }
});

test('every lesson file is rendered: path lessons, or the Identity track', async () => {
  const { readdirSync } = await import('node:fs');
  const listed = new Set(stages.flatMap((s) => s.lessons.map((l) => `${l.dir ?? 'dol'}/${l.slug}.mdx`)));
  const tutorials = new URL('../src/content/tutorials/', import.meta.url);
  for (const dir of readdirSync(tutorials)) {
    assert.ok(['dol', 'world'].includes(dir), `src/content/tutorials/${dir} is not loaded by any page`);
    for (const f of readdirSync(new URL(`${dir}/`, tutorials))) {
      // DOL lessons not on the path are still served at /dol/tutorials/<slug>
      if (dir === 'world') assert.ok(listed.has(`world/${f}`), `world/${f} is not on the path`);
    }
  }
  const content = new URL('../content/', import.meta.url);
  for (const f of readdirSync(content, { recursive: true }).filter((f) => f.endsWith('.mdx')))
    assert.match(f, /^tutorials\/identity\//, `content/${f} is not loaded by any page`);
});
