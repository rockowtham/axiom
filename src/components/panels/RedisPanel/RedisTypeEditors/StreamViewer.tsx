import React from 'react'

interface StreamViewerProps {
  value: { entries: { id: string; fields: Record<string, string> }[] } | null
  profileId: string | null
  key: string
  onRefresh: () => void
  onValueChange: () => void
}

export function StreamViewer({ value }: StreamViewerProps) {
  const entries = value?.entries ?? []
  return (
    <div className="flex flex-1 flex-col overflow-auto p-4">
      <div className="space-y-3">
        {entries.map(({ id, fields }) => (
          <div
            key={id}
            className="rounded border border-[var(--axiom-border)] bg-[var(--axiom-bg)] p-3"
          >
            <p className="mb-2 font-mono text-xs text-[var(--axiom-accent)]">{id}</p>
            <dl className="space-y-1 text-sm">
              {Object.entries(fields).map(([k, v]) => (
                <div key={k} className="flex gap-2">
                  <dt className="text-[var(--axiom-text-muted)] shrink-0">{k}:</dt>
                  <dd className="font-mono text-[var(--axiom-text)] break-all">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[10px] text-[var(--axiom-text-muted)]">
        {entries.length} entries
      </p>
    </div>
  )
}
