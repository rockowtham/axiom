import React from 'react'
import { FileCode, Plus, X } from 'lucide-react'
import type { IDETab } from './MonacoIDE'

export interface MonacoTabBarProps {
  tabs: IDETab[]
  activeTabId: string
  onTabChange: (tabId: string) => void
  onTabClose: (tabId: string) => void
  onNewFile: () => void
}

export function MonacoTabBar({
  tabs,
  activeTabId,
  onTabChange,
  onTabClose,
  onNewFile,
}: MonacoTabBarProps) {
  return (
    <div className="flex items-center gap-0 border-b border-[var(--axiom-border)] bg-[var(--axiom-panel)]">
      <div className="flex flex-1 overflow-x-auto">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            role="button"
            tabIndex={0}
            onClick={() => onTabChange(tab.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onTabChange(tab.id)
            }}
            className={`group flex cursor-pointer items-center gap-2 border-r border-[var(--axiom-border)] px-3 py-2 text-xs transition-colors hover:bg-white/5 ${
              activeTabId === tab.id
                ? 'border-b-2 border-b-[var(--axiom-accent)] bg-[var(--axiom-bg)] text-[var(--axiom-text)]'
                : 'text-[var(--axiom-text-secondary)]'
            }`}
          >
            <FileCode size={14} className="shrink-0" />
            <span className="max-w-[120px] truncate" title={tab.filePath}>
              {tab.fileName}
            </span>
            {tab.isDirty && (
              <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--axiom-warning)]" />
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onTabClose(tab.id)
              }}
              className="ml-1 rounded p-0.5 opacity-0 hover:bg-white/10 group-hover:opacity-100"
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onNewFile}
        className="flex h-8 w-8 shrink-0 items-center justify-center text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-[var(--axiom-text)]"
        title="New file"
      >
        <Plus size={16} />
      </button>
    </div>
  )
}
