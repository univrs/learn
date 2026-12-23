// `has` is leaving DOL (decision 2026-12-23): a field is `name: type`, and the
// prose form `subject has property` is retired. No DOL shown on learn may use
// either. Lesson text may still mention `has` to say it is going away.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

function files(dir, ext) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) return files(p, ext)
    return ext.some((e) => p.endsWith(e)) ? [p] : []
  })
}

const sources = [
  ...files('src/content/samples', ['.dol', '.ts']),
  ...files('src/pages', ['.tsx', '.ts']),
  ...files('src/components', ['.tsx', '.ts']),
]

// `has name: type`, at the start of a line or inside one-line gens.
const field = /(^|[{\s])has\s+\w+\s*:/
// `subject has property` on a line of its own (also after adds/deprecates).
const prose = /^\s*(adds\s+|deprecates\s+)?[A-Za-z_.]+\s+has\s+[A-Za-z_.]+\s*(\}|`|$)/

test('no DOL on learn writes a field with has', () => {
  const hits = sources.flatMap((f) =>
    readFileSync(f, 'utf8').split('\n').flatMap((line, i) => (field.test(line) ? [`${f}:${i + 1}: ${line.trim()}`] : [])))
  assert.deepEqual(hits, [])
})

test('no DOL on learn uses the prose form subject has property', () => {
  const hits = sources.flatMap((f) =>
    readFileSync(f, 'utf8').split('\n').flatMap((line, i) => (prose.test(line) ? [`${f}:${i + 1}: ${line.trim()}`] : [])))
  assert.deepEqual(hits, [])
})

// `has` named as a keyword in a legend or list, e.g. `has, is`.
const keyword = /^\s*has\s*(,|$)/

test('no keyword legend on learn lists has', () => {
  const hits = sources.flatMap((f) =>
    readFileSync(f, 'utf8').split('\n').flatMap((line, i) => (keyword.test(line) ? [`${f}:${i + 1}: ${line.trim()}`] : [])))
  assert.deepEqual(hits, [])
})

test('the checks catch both forms', () => {
  assert.ok(keyword.test('    has, is'))
  assert.ok(!keyword.test('  has a unique identifier.'))
  assert.ok(field.test('  has content: string'))
  assert.ok(field.test("gen Point { has x: i64 }"))
  assert.ok(prose.test('  message has content'))
  assert.ok(prose.test('  deprecates container has status'))
  assert.ok(!field.test('  content: string'))
  assert.ok(!prose.test('  A container has a unique identity derived from a key.'))
})
