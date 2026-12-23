// Every piece of DOL on learn is real DOL (decision 2026-12-23): it compiles
// with the compiler readers use, and nothing in it looks like a check that
// the compiler then ignores.
//
// - No `rule` / `constraint`: no released compiler runs a rule (`holds { }`
//   checks come with the next DOL release), so a rule shown today checks
//   nothing. Invariants go in the docs block until then.
// - No prose statements (`x is y`, `x derives from y`, `x requires y`,
//   `x never y`, `x matches y`, `emits`): they compile to nothing.
//   Say it with typed fields, constants and functions, or in docs.
// - No `uses` and no trait `law` until a released compiler (0.9) gives them
//   meaning: in 0.8.5 they change nothing a reader can run (ruling
//   2026-12-23). Relax this when the sites move to 0.9.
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

const RULE = /^\s*(pub\s+)?(rule|constraint)\s+[\w.]+[^{]*\{/
const PROSE =
  /^\s*((adds|deprecates)\s+)?(forall\s+\w+\s+|each\s+)?[A-Za-z_][\w.]*\s+(is|derives\s+from|requires|never|matches|emits)\s+[A-Za-z_][\w.]*\s*(\}|`|$)/
const NOT_YET = /^\s*(uses\s+[A-Za-z_][\w.]*\s*$|law\s+\w+)/
const PLACEHOLDER = /\b(Type1|Type2|ReturnType|GeneName|function_name|param1|param2|field1|field2|value1|value2|variableName)\b/

test('no DOL on learn declares a rule, which no released compiler runs', () => {
  assert.deepEqual(hits(dolSources, RULE), [])
  assert.deepEqual(lessonBlocks().filter((b) => b.src.split('\n').some((l) => RULE.test(l))).map((b) => b.f), [])
})

test('no DOL on learn uses prose statements that compile to nothing', () => {
  assert.deepEqual(hits(dolSources, PROSE), [])
  assert.deepEqual(lessonBlocks().filter((b) => b.src.split('\n').some((l) => PROSE.test(l))).map((b) => b.f), [])
})

test('no DOL on learn uses `uses` or trait `law`, which do nothing in 0.8.5', () => {
  assert.deepEqual(hits(dolSources, NOT_YET), [])
  assert.deepEqual(lessonBlocks().filter((b) => b.src.split('\n').some((l) => NOT_YET.test(l))).map((b) => b.f), [])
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
