import { ReactNode } from 'react'
import { Info, AlertTriangle, ShieldCheck, Lightbulb } from 'lucide-react'

type CalloutType = 'info' | 'warning' | 'important' | 'security' | 'tip'

interface CalloutProps {
  type?: CalloutType
  title?: string
  children: ReactNode
}

const icons = {
  info: Info,
  warning: AlertTriangle,
  important: AlertTriangle,
  security: ShieldCheck,
  tip: Lightbulb,
}

/**
 * Bordered note used in tutorial MDX: `<Callout type="warning" title="...">...</Callout>`.
 */
export function Callout({ type = 'info', title, children }: CalloutProps) {
  const Icon = icons[type]
  const accent = type === 'warning' || type === 'important' ? 'var(--glow-gold)' : 'var(--glow-cyan)'
  return (
    <aside
      className="my-6 rounded-lg p-4 not-prose"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderLeft: `3px solid ${accent}`,
      }}
    >
      {title && (
        <p className="flex items-center gap-2 mb-2 font-semibold" style={{ color: accent }}>
          <Icon className="w-4 h-4 flex-shrink-0" />
          {title}
        </p>
      )}
      <div className="text-base leading-relaxed [&>p]:mb-2 [&>p:last-child]:mb-0" style={{ color: 'var(--text-secondary)' }}>
        {children}
      </div>
    </aside>
  )
}

export default Callout
