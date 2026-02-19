import React from 'react'

interface JsonEditorProps {
  value: string
  onChange?: (value: string) => void
  readOnly?: boolean
}

export function JsonEditor({ value, readOnly }: JsonEditorProps) {
  return (
    <pre className="flex-1 overflow-auto rounded border border-[var(--axiom-border)] bg-[var(--axiom-bg)] p-4 font-mono text-sm text-[var(--axiom-text)] whitespace-pre-wrap break-words">
      {value}
    </pre>
  )
}
