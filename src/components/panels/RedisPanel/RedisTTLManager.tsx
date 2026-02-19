import React from 'react'

export function RedisTTLManager({
  ttl,
  onSetTTL,
  onPersist,
  readOnly,
}: {
  ttl: number
  onSetTTL: () => void
  onPersist: () => void
  readOnly?: boolean
}) {
  const str = ttl === -1 ? 'No expiry' : ttl === 0 ? 'Expired' : `${ttl}s`
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-[var(--axiom-text-muted)]">TTL:</span>
      <span className="text-[var(--axiom-text)]">{str}</span>
      {!readOnly && ttl !== -1 && (
        <button
          type="button"
          onClick={onPersist}
          className="rounded border border-[var(--axiom-border)] px-1.5 py-0.5 hover:bg-white/5"
        >
          Persist
        </button>
      )}
      {!readOnly && (
        <button
          type="button"
          onClick={onSetTTL}
          className="rounded border border-[var(--axiom-border)] px-1.5 py-0.5 hover:bg-white/5"
        >
          Set TTL
        </button>
      )}
    </div>
  )
}
