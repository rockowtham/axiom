import React from 'react'

export function RedisMemoryStats({ info }: { info: Record<string, string> | null }) {
  if (!info) return null
  const used = info.used_memory_human ?? info.used_memory ?? '—'
  const peak = info.used_memory_peak_human ?? '—'
  return (
    <div className="grid grid-cols-2 gap-2 p-4">
      <div className="rounded border border-[var(--axiom-border)] p-2">
        <p className="text-[10px] text-[var(--axiom-text-muted)]">Used Memory</p>
        <p className="text-sm font-semibold text-[var(--axiom-text)]">{used}</p>
      </div>
      <div className="rounded border border-[var(--axiom-border)] p-2">
        <p className="text-[10px] text-[var(--axiom-text-muted)]">Peak Memory</p>
        <p className="text-sm font-semibold text-[var(--axiom-text)]">{peak}</p>
      </div>
    </div>
  )
}
