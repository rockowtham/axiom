import type { PriceIQResult } from '@/hooks/usePriceIQ'

const AGENTS = [
  { key: 'fundamental', name: 'AXIOM · FUNDAMENTAL' },
  { key: 'technical', name: 'AXIOM · TECHNICAL' },
  { key: 'sentiment', name: 'AXIOM · SENTIMENT' },
  { key: 'narrative', name: 'AXIOM · NARRATIVE' },
]

export function AgentStatusBar({ data }: { data: PriceIQResult }) {
  const status = data.agentStatus || {}

  return (
    <div className="rounded-lg border border-[var(--axiom-border)] bg-[var(--axiom-panel)] p-4">
      <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-[var(--axiom-text-muted)]">
        AXIOM · CORE PIPELINE
      </p>
      <div className="space-y-2">
        {AGENTS.map(({ key, name }) => {
          const s = status[key] || { status: 'IDLE' }
          const st = (s.status || 'IDLE').toUpperCase()
          const isComplete = st === 'COMPLETE'
          const isRunning = st === 'RUNNING'
          const isError = st === 'ERROR'
          const badgeColor = isComplete
            ? 'text-[var(--axiom-positive)]'
            : isRunning
              ? 'text-[var(--axiom-accent)]'
              : isError
                ? 'text-[var(--axiom-negative)]'
                : 'text-[var(--axiom-text-muted)]'
          return (
            <div key={key} className="flex items-center gap-2 text-sm">
              <span className="text-[var(--axiom-accent)]">⬡</span>
              <span className="flex-1 text-[var(--axiom-text)]">{name}</span>
              <span className={`flex items-center gap-1 text-xs ${badgeColor}`}>
                {isRunning && (
                  <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                )}
                {isComplete && '✓'}
                {st}
                {s.duration != null && ` ${s.duration.toFixed(1)}s`}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
