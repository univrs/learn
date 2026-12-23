// DOL 0.9 makes a docs block required on every gen, trait, rule, system and
// evo (dol #138), so every sample that works today carries one already and
// keeps working when the sites move to 0.9. Samples labelled planned or
// needs are left out: they do not compile today anyway.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    return statSync(p).isDirectory() ? files(p) : p.endsWith('.dol') ? [p] : []
  })
}

const DECL = /^\s*(pub(\([a-z]+\))?\s+)?(gen|trait|rule|system|evo)\s+[\w.]+/gm
const DOCS = /^\s*docs\s*\{/gm

/** Declarations in `src` that need a docs block, minus the docs blocks it has. */
export function missingDocs(src) {
  return (src.match(DECL) ?? []).length - (src.match(DOCS) ?? []).length
}

test('every sample that works today gives each declaration a docs block', () => {
  const short = files('src/content/samples')
    .map((f) => ({ f, src: readFileSync(f, 'utf8') }))
    .filter(({ src }) => !/^\/\/ lesson: (planned|needs)/.test(src))
    .filter(({ src }) => missingDocs(src) > 0)
    .map(({ f }) => f)
  assert.deepEqual(short, [])
})

test('the count sees a missing docs block', () => {
  assert.equal(missingDocs('gen A {\n  x: i64\n}\n'), 1)
  assert.equal(missingDocs('gen A {\n  x: i64\n}\n\ndocs {\n  An A.\n}\n'), 0)
  assert.equal(missingDocs('pub trait T {\n  fun f() -> i64\n\n  docs {\n    A T.\n  }\n}\n'), 0)
})
