import React from 'react'

export function RedisInfoPanel({ info }: { info: Record<string, string> | null }) {
  if (!info) return <p className="p-4 text-sm text-[var(--axiom-text-muted)]">No server info</p>
  return (
    <div className="overflow-auto p-4">
      <pre className="font-mono text-xs text-[var(--axiom-text)] whitespace-pre-wrap">
        {Object.entries(info)
          .map(([k, v]) => `${k}: ${v}`)
          .join('\n')}
      </pre>
    </div>
  )
}
