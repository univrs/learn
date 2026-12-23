// Every piece of DOL on learn is real DOL (decision 2026-12-23): it compiles
// with the compiler readers use, and nothing in it looks like a check that
// the compiler then ignores.
//
// - Every `rule` carries a `holds { }` check (DOL 0.9.0, RFC 0007): a rule
//   without one checks nothing. `constraint` is gone.
// - No prose statements (`x is y`, `x derives from y`, `x requires y`,
//   `x never y`, `x matches y`, `emits`): they compile to nothing.
//   Say it with typed fields, constants and functions, or in docs.
// - `uses` and trait `law` are real since 0.9.0 (a supertrait / extends, and a
//   law dol-check --verify proves in Lean), so they are allowed again.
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

const PROSE =
  /^\s*((adds|deprecates)\s+)?(forall\s+\w+\s+|each\s+)?[A-Za-z_][\w.]*\s+(is|derives\s+from|requires|never|matches|emits)\s+[A-Za-z_][\w.]*\s*(\}|`|$)/
const PLACEHOLDER = /\b(Type1|Type2|ReturnType|GeneName|function_name|param1|param2|field1|field2|value1|value2|variableName)\b/

/** Each `rule … {` block of `src` with its body, to the matching brace. */
function rules(src) {
  const out = []
  for (const m of src.matchAll(/^\s*(pub\s+)?rule\s+[\w.]+[^{\n]*\{/gm)) {
    let i = m.index + m[0].length, depth = 1
    while (depth && i < src.length) depth += (src[i] === '{') - (src[i++] === '}')
    out.push(src.slice(m.index, i))
  }
  return out
}

test('every rule on learn carries a holds check', () => {
  const sources = [...dolSources.map((f) => ({ f, src: readFileSync(f, 'utf8') })), ...lessonBlocks()]
  const empty = sources.flatMap(({ f, src }) => rules(src).filter((r) => !/\bholds\s*\{/.test(r)).map((r) => `${f}: ${r.split('\n')[0].trim()}`))
  assert.deepEqual(empty, [])
  assert.deepEqual(hits(dolSources, /^\s*(pub\s+)?constraint\s/), [])
})

test('the rule check sees a rule without holds', () => {
  assert.equal(rules('rule a.b {\n  x never y\n}\n').filter((r) => !/\bholds\s*\{/.test(r)).length, 1)
  assert.equal(rules('rule a.b {\n  holds { X >= 0 }\n}\n').filter((r) => !/\bholds\s*\{/.test(r)).length, 0)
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
