import React from 'react'
import { ChevronRight, File, Folder, FolderOpen } from 'lucide-react'

export function TreeItem({
  name,
  isDir,
  open,
  onToggle,
  onSelect,
  children,
  level = 0,
}: {
  name: string
  isDir: boolean
  open?: boolean
  onToggle?: () => void
  onSelect?: () => void
  children?: React.ReactNode
  level?: number
}) {
  const paddingLeft = 12 + level * 16
  const Icon = isDir ? (open ? FolderOpen : Folder) : File

  return (
    <div>
      <div
        className="flex cursor-pointer items-center gap-1 py-1 pr-2 text-sm text-[var(--axiom-text)] hover:bg-white/5"
        style={{ paddingLeft }}
        onClick={isDir ? onToggle : onSelect}
      >
        {isDir ? (
          <button
            type="button"
            className="flex h-5 w-5 shrink-0 items-center justify-center"
            onClick={(e) => {
              e.stopPropagation()
              onToggle?.()
            }}
          >
            <ChevronRight
              size={14}
              className={`transition-transform ${open ? 'rotate-90' : ''}`}
            />
          </button>
        ) : (
          <span className="w-5" />
        )}
        <Icon size={14} className="shrink-0 text-[var(--axiom-text-muted)]" />
        <span className="truncate">{name}</span>
      </div>
      {isDir && open && children && <div>{children}</div>}
    </div>
  )
}
