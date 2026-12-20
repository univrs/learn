import DOLRepl from './DOLRepl'
import { highlight } from '../lib/dol/highlight'
import { parseSample, type Label } from '../lib/dol/sample'
import { DOL_VERSION } from '../lib/dol/version'

const files = import.meta.glob<string>('../content/samples/**/*.dol', { query: '?raw', import: 'default', eager: true })

function badge(label: Label): string {
  switch (label.kind) {
    case 'runs': return `Runs in DOL ${DOL_VERSION}`
    case 'checks': return `Valid DOL ${DOL_VERSION}`
    case 'needs': return `Coming in DOL ${label.release}`
    case 'planned': return 'Not in DOL yet'
  }
}

/** A lesson sample: <Dol src="control-flow/max" />. tests/dol-samples.test.mjs checks every one. */
export default function Dol({ src }: { src: string }) {
  const { label, source, prelude } = parseSample(files[`../content/samples/${src}.dol`])

  if (label.kind === 'runs' || label.kind === 'checks') {
    return (
      <div className="not-prose mb-6">
        <DOLRepl cell={{ source, prelude }} badge={badge(label)} height={`${source.split('\n').length * 1.6 + 2.5}em`} showHistory={false} />
      </div>
    )
  }
  return (
    <div className="not-prose dol-repl mb-6">
      <div className="dol-repl-toolbar">
        <span className="dol-repl-badge dol-repl-badge-muted">{badge(label)}</span>
      </div>
      <pre className="p-4 overflow-x-auto font-mono text-sm" style={{ color: 'var(--text-primary)' }} dangerouslySetInnerHTML={{ __html: highlight(source) }} />
    </div>
  )
}
