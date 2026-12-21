// The Build a world lessons quote the dol-world template. Every DOL excerpt
// must appear word for word in the pinned copy, so a lesson can't show code
// the template doesn't have.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

const dir = new URL('../src/content/tutorials/world/', import.meta.url);
const pinned = new URL('../src/content/worlds/dol-world/', import.meta.url);
const main = readFileSync(new URL('main.dol', pinned), 'utf8');
const source = JSON.parse(readFileSync(new URL('SOURCE.json', pinned), 'utf8'));
const lessons = readdirSync(dir).filter((f) => f.endsWith('.mdx')).map((f) => [f, readFileSync(new URL(f, dir), 'utf8')]);

test('the pinned template is the file SOURCE.json describes', () => {
  assert.equal(createHash('sha256').update(main).digest('hex'), source.sha256);
  assert.match(source.commit, /^[0-9a-f]{40}$/);
});

test('every DOL excerpt in a world lesson is in the template', () => {
  let n = 0;
  for (const [f, text] of lessons) for (const [, code] of text.matchAll(/```dol\n([\s\S]*?)```/g)) {
    n++;
    assert.ok(main.includes(code), `${f}: excerpt not in main.dol:\n${code}`);
  }
  assert.ok(n >= 3, 'the lessons quote the template');
});

test('the install line uses the commit the template was pinned from', () => {
  const short = source.commit.slice(0, 7);
  for (const [f, text] of lessons) for (const m of text.matchAll(/--rev (\w+)/g)) assert.equal(m[1], short, f);
});
