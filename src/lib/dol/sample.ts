// A lesson sample is a .dol file whose first line says what to expect of it:
//
//   // lesson: runs = 42     it runs, and main() gives this value
//   // lesson: checks        valid DOL with nothing to run
//   // lesson: needs 0.8.4   doesn't work until that release
//   // lesson: planned       doesn't work, and no release is planned
//
// `needs` and `planned` may add `= 42` when the compiler accepts the code but
// gives a wrong answer: it works only once it gives 42.
//
// Code after a line "// included:" is shown as code the sample depends on.
import type { RunResult } from './run.ts'

export type Label =
  | { kind: 'runs'; value: string }
  | { kind: 'checks' }
  | { kind: 'needs'; release: string; value?: string }
  | { kind: 'planned'; value?: string }

export interface Sample { label: Label; source: string; prelude?: string }

export function parseSample(text: string): Sample {
  const end = text.indexOf('\n')
  const first = text.slice(0, end)
  const m = first.match(/^\/\/ lesson: (?:(runs) = (.+)|(checks)|(?:(planned)|needs (\d+\.\d+\.\d+))(?: = (.+))?)$/)
  if (!m) throw new Error(`not a sample label: ${first}`)
  const label: Label = m[1] ? { kind: 'runs', value: m[2] }
    : m[3] ? { kind: 'checks' }
    : m[4] ? { kind: 'planned', value: m[6] }
    : { kind: 'needs', release: m[5], value: m[6] }
  const [source, prelude] = text.slice(end + 1).split('\n// included:\n')
  return { label, source: source.trim(), ...(prelude && { prelude: prelude.trim() }) }
}

const atLeast = (version: string, release: string) => {
  const [a, b] = [version, release].map((v) => v.split('.').map(Number))
  const i = a.findIndex((n, k) => n !== b[k])
  return i < 0 || a[i] > b[i]
}

/** What is wrong with the label, or null if it is true of this compiler. */
export function judge(label: Label, result: RunResult, version: string): string | null {
  const expected = 'value' in label ? label.value : undefined
  const works = result.status !== 'error' && (expected === undefined || (result.status === 'ran' && result.value === expected))
  const got = JSON.stringify(result)
  switch (label.kind) {
    case 'runs':
      return result.status === 'ran' && result.value === label.value ? null : `should give ${label.value}, got ${got}`
    case 'checks':
      return result.status === 'checked' || result.status === 'empty' ? null : `should be valid with nothing to run, got ${got}`
    case 'planned':
      return works ? `works in ${version} now: relabel it and update its lesson. Got ${got}` : null
    case 'needs':
      if (works) return `works in ${version} now: relabel it and update its lesson. Got ${got}`
      return atLeast(version, label.release) ? `was promised for ${label.release} and still fails in ${version}: ${got}` : null
  }
}
