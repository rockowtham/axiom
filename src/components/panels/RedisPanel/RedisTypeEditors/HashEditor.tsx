import React from 'react'

interface HashEditorProps {
  value: { fields: { field: string; value: string }[] } | null
  profileId: string | null
  key: string
  onRefresh: () => void
  onValueChange: () => void
}

export function HashEditor({ value }: HashEditorProps) {
  const fields = value?.fields ?? []
  return (
    <div className="flex flex-1 flex-col overflow-auto p-4">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--axiom-border)] text-left text-[var(--axiom-text-muted)]">
            <th className="pb-2 pr-4 font-medium">FIELD</th>
            <th className="pb-2 font-medium">VALUE</th>
          </tr>
        </thead>
        <tbody>
          {fields.map(({ field, value: v }) => (
            <tr key={field} className="border-b border-[var(--axiom-border)]">
              <td className="py-2 pr-4 font-mono text-[var(--axiom-text)]">{field}</td>
              <td className="py-2 font-mono text-[var(--axiom-text)] break-all">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-[10px] text-[var(--axiom-text-muted)]">
        {fields.length} fields
      </p>
    </div>
  )
}
