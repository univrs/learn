// Every piece of DOL on learn is real DOL (decision 2026-12-23): it compiles
// with the compiler readers use, and nothing in it looks like a check that
// the compiler then ignores.
//
// - Every `rule` has a `holds { }` check (DOL 0.9 compiles each to an export
//   `dol_rule.<name>`); a rule without one checks nothing. No `constraint`.
// - No prose statements (`x is y`, `x derives from y`, `x requires y`,
//   `x never y`, `x matches y`, `emits`): they compile to nothing.
//   Say it with typed fields, constants and functions, or in docs.
// - No placeholders (`Type1`, `GeneName`, …): show code that compiles as is.
// - Pages show DOL only through samples (<Dol src="pages/…" />), which
//   tests/dol-samples.test.mjs runs; a page never carries DOL inline.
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

const dolSources = files('src/content/samples', ['.dol', '.ts'])
const pages = [...files('src/pages', ['.tsx', '.ts']), ...files('src/components', ['.tsx', '.ts'])]
const lessons = files('src/content/tutorials', ['.mdx'])

/** Lines of `files` matching `re`, as `file:line: text`. */
function hits(list, re) {
  return list.flatMap((f) =>
    readFileSync(f, 'utf8')
      .split('\n')
      .flatMap((line, i) => (re.test(line) ? [`${f}:${i + 1}: ${line.trim()}`] : [])),
  )
}

/** The ```dol blocks of the lessons. */
function lessonBlocks() {
  return lessons.flatMap((f) =>
    [...readFileSync(f, 'utf8').matchAll(/```dol\n([\s\S]*?)```/g)].map((m) => ({ f, src: m[1] })),
  )
}

const CONSTRAINT = /^\s*(pub\s+)?constraint\s+[\w.]+[^{]*\{/
const RULE_START = /(^|\n)\s*(pub\s+)?rule\s+([\w.]+)[^{\n]*\{/g

/** Rules in `src` with no `holds { }` inside their braces, by name. */
function rulesWithoutHolds(src) {
  return [...src.matchAll(RULE_START)].flatMap((m) => {
    let depth = 1
    let i = m.index + m[0].length
    for (; i < src.length && depth > 0; i++) depth += src[i] === '{' ? 1 : src[i] === '}' ? -1 : 0
    return /\bholds\s*\{/.test(src.slice(m.index, i)) ? [] : [m[3]]
  })
}
const PROSE =
  /^\s*((adds|deprecates)\s+)?(forall\s+\w+\s+|each\s+)?[A-Za-z_][\w.]*\s+(is|derives\s+from|requires|never|matches|emits)\s+[A-Za-z_][\w.]*\s*(\}|`|$)/
const PLACEHOLDER = /\b(Type1|Type2|ReturnType|GeneName|function_name|param1|param2|field1|field2|value1|value2|variableName)\b/

test('every rule on learn has a holds check, and no constraint is left', () => {
  assert.deepEqual(hits(dolSources, CONSTRAINT), [])
  const texts = [...dolSources.map((f) => ({ f, src: readFileSync(f, 'utf8') })), ...lessonBlocks()]
  assert.deepEqual(texts.flatMap(({ f, src }) => rulesWithoutHolds(src).map((n) => `${f}: rule ${n}`)), [])
  assert.ok(texts.some(({ src }) => RULE_START.test(src) && rulesWithoutHolds(src).length === 0), 'no rule sample at all')
})

test('no DOL on learn uses prose statements that compile to nothing', () => {
  assert.deepEqual(hits(dolSources, PROSE), [])
  assert.deepEqual(lessonBlocks().filter((b) => b.src.split('\n').some((l) => PROSE.test(l))).map((b) => b.f), [])
})

test('no DOL on learn uses placeholder names', () => {
  assert.deepEqual(hits(dolSources, PLACEHOLDER), [])
  // Code blocks on DOL pages; grammar legends in prose may name parts.
  const blocks = pages
    .filter((f) => f.startsWith('src/pages/dol/'))
    .flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/<pre[^>]*>\s*\{`((?:[^`\\]|\\.)*)`\}/g)]
      .filter((m) => PLACEHOLDER.test(m[1])).map((m) => `${f}: ${m[1].trim().split('\n')[0]}`))
  assert.deepEqual(blocks, [])
})

test('pages carry no inline DOL: they show samples', () => {
  const DECL = /^\s*(pub\s+)?(gen|trait|rule|constraint|system|evo|evolves|sex|module|fun)\s+[\w.]/m
  const inline = pages.flatMap((f) =>
    [...readFileSync(f, 'utf8').matchAll(/<pre[^>]*>\s*\{`((?:[^`\\]|\\.)*)`\}/g)]
      .filter((m) => DECL.test(m[1]))
      .map((m) => `${f}: ${m[1].trim().split('\n')[0]}`),
  )
  assert.deepEqual(inline, [])
})
