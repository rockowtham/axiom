import React from 'react'
import { Plus, RefreshCw, Download, Upload } from 'lucide-react'
import type { RedisKeyInfo } from '@/store/redisStore'

const TYPE_LABELS: Record<string, string> = {
  string: 'STR',
  hash: 'HASH',
  list: 'LIST',
  set: 'SET',
  zset: 'ZSET',
  stream: 'STRM',
}

export function RedisToolbar({
  selectedKey,
  keyInfo,
  onNewKey,
  onRefresh,
  onImport,
  onExport,
}: {
  selectedKey: RedisKeyInfo | null
  keyInfo?: { type: string; memoryBytes?: number; encoding?: string }
  onNewKey: () => void
  onRefresh: () => void
  onImport: () => void
  onExport: () => void
}) {
  const sizeStr =
    keyInfo?.memoryBytes != null && keyInfo.memoryBytes > 0
      ? keyInfo.memoryBytes >= 1024
        ? `${(keyInfo.memoryBytes / 1024).toFixed(1)} KB`
        : `${keyInfo.memoryBytes} B`
      : null

  return (
    <div
      className="flex h-9 items-center justify-between border-b border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-3"
      style={{ height: 36 }}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onNewKey}
          className="flex items-center gap-1.5 rounded border border-[var(--axiom-border)] px-2 py-1 text-xs text-[var(--axiom-text)] hover:bg-white/5"
        >
          <Plus size={14} />
          New Key
        </button>
        <button
          type="button"
          onClick={onRefresh}
          className="flex items-center gap-1.5 rounded p-1 text-[var(--axiom-text-secondary)] hover:bg-white/5 hover:text-white"
        >
          <RefreshCw size={14} />
        </button>
        <button
          type="button"
          onClick={onImport}
          className="flex items-center gap-1.5 rounded p-1 text-[var(--axiom-text-secondary)] hover:bg-white/5 hover:text-white"
          title="Import"
        >
          <Upload size={14} />
        </button>
        <button
          type="button"
          onClick={onExport}
          className="flex items-center gap-1.5 rounded p-1 text-[var(--axiom-text-secondary)] hover:bg-white/5 hover:text-white"
          title="Export"
        >
          <Download size={14} />
        </button>
      </div>
      <div className="flex items-center gap-2 text-xs text-[var(--axiom-text-secondary)]">
        {selectedKey && (
          <>
            <span className="truncate max-w-[200px] font-mono" title={selectedKey.key}>
              {selectedKey.key}
            </span>
            {keyInfo && (
              <span className="shrink-0">
                {TYPE_LABELS[keyInfo.type] || keyInfo.type} {sizeStr && `· ${sizeStr}`}
                {keyInfo.encoding && ` · ${keyInfo.encoding}`}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  )
}
