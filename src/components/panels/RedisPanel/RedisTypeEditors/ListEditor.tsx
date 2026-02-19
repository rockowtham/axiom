import React from 'react'

interface ListEditorProps {
  value: { items: { index: number; value: string }[]; total: number } | null
  profileId: string | null
  key: string
  onRefresh: () => void
  onValueChange: () => void
}

export function ListEditor({ value }: ListEditorProps) {
  const items = value?.items ?? []
  const total = value?.total ?? 0
  return (
    <div className="flex flex-1 flex-col overflow-auto p-4">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--axiom-border)] text-left text-[var(--axiom-text-muted)]">
            <th className="w-12 pb-2 pr-4 font-medium">#</th>
            <th className="pb-2 font-medium">VALUE</th>
          </tr>
        </thead>
        <tbody>
          {items.map(({ index, value: v }) => (
            <tr key={index} className="border-b border-[var(--axiom-border)]">
              <td className="py-2 pr-4 text-[var(--axiom-text-muted)]">{index}</td>
              <td className="py-2 font-mono text-[var(--axiom-text)] break-all">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-[10px] text-[var(--axiom-text-muted)]">
        Showing {items.length} of {total} items
      </p>
    </div>
  )
}
