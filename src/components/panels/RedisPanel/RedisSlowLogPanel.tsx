import React from 'react'

export function RedisSlowLogPanel({ entries }: { entries: unknown[] }) {
  return (
    <div className="overflow-auto p-4">
      <p className="mb-2 text-xs text-[var(--axiom-text-muted)]">
        Slow Log — {entries.length} entries
      </p>
      <pre className="font-mono text-xs text-[var(--axiom-text)]">
        {JSON.stringify(entries, null, 2)}
      </pre>
    </div>
  )
}
