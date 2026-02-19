import React from 'react'

interface StringEditorProps {
  value: { value: string | null } | null
  profileId: string | null
  key: string
  onRefresh: () => void
  onValueChange: () => void
}

export function StringEditor({ value, profileId, key: keyName }: StringEditorProps) {
  const str = value?.value ?? ''
  return (
    <div className="flex flex-1 flex-col p-4">
      <textarea
        readOnly
        className="min-h-[200px] w-full flex-1 rounded border border-[var(--axiom-border)] bg-[var(--axiom-bg)] p-3 font-mono text-sm text-[var(--axiom-text)]"
        value={str}
      />
      <p className="mt-2 text-[10px] text-[var(--axiom-text-muted)]">
        {str.length} characters
      </p>
    </div>
  )
}
