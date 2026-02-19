import React from 'react'

type Status = 'online' | 'offline' | 'pending'

export function StatusBadge({
  status,
  label,
  onClick,
}: {
  status: Status
  label: string
  onClick?: () => void
}) {
  const dotColor =
    status === 'online'
      ? 'bg-[var(--axiom-positive)]'
      : status === 'offline'
        ? 'bg-[var(--axiom-negative)]'
        : 'bg-[var(--axiom-warning)]'

  return (
    <button
      type="button"
      onClick={onClick}
      className="no-drag flex items-center gap-2 rounded-full border border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-3 py-1.5 text-xs text-[var(--axiom-text-secondary)] hover:bg-white/5 transition-colors"
    >
      <span className={`h-2 w-2 rounded-full ${dotColor}`} />
      {label}
    </button>
  )
}
