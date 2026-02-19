import React from 'react'
import { ChevronRight } from 'lucide-react'

export function MonacoBreadcrumb({ filePath }: { filePath: string }) {
  const parts = filePath.split(/[/\\]/).filter(Boolean)
  return (
    <div className="flex items-center gap-1 border-b border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-2 py-1 font-mono text-xs text-[var(--axiom-text-secondary)]">
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 && <ChevronRight size={12} className="shrink-0" />}
          <span className={i === parts.length - 1 ? 'text-[var(--axiom-text)]' : ''}>
            {p}
          </span>
        </React.Fragment>
      ))}
    </div>
  )
}
