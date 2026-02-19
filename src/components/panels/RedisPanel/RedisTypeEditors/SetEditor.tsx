import React from 'react'

interface SetEditorProps {
  value: { nextCursor: string; members: string[] } | null
  profileId: string | null
  key: string
  onRefresh: () => void
  onValueChange: () => void
}

export function SetEditor({ value }: SetEditorProps) {
  const members = value?.members ?? []
  return (
    <div className="flex flex-1 flex-col overflow-auto p-4">
      <ul className="space-y-1">
        {members.map((m) => (
          <li
            key={m}
            className="rounded border border-[var(--axiom-border)] px-3 py-2 font-mono text-sm text-[var(--axiom-text)]"
          >
            {m}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[10px] text-[var(--axiom-text-muted)]">
        {members.length} members
      </p>
    </div>
  )
}
