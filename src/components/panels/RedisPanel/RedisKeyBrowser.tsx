import React from 'react'
import type { RedisKeyInfo } from '@/store/redisStore'

const TYPE_COLORS: Record<string, string> = {
  string: '#2F81F7',
  hash: '#A855F7',
  list: '#3FB950',
  set: '#F59E0B',
  zset: '#EC4899',
  stream: '#14B8A6',
}

function typeLabel(type: string): string {
  const m: Record<string, string> = {
    string: 'STR',
    hash: 'HASH',
    list: 'LIST',
    set: 'SET',
    zset: 'ZSET',
    stream: 'STRM',
  }
  return m[type] || type.toUpperCase().slice(0, 4)
}

function ttlDisplay(ttl: number): string {
  if (ttl === -1) return ''
  if (ttl === 0) return 'EXP'
  if (ttl < 60) return `${ttl}s`
  if (ttl < 3600) return `${Math.floor(ttl / 60)}m`
  return `${Math.floor(ttl / 3600)}h`
}

export function RedisKeyBrowser({
  keys,
  selectedKey,
  onSelectKey,
  scanCursor,
  totalKeys,
  isLoading,
  onLoadMore,
}: {
  keys: RedisKeyInfo[]
  selectedKey: RedisKeyInfo | null
  onSelectKey: (key: RedisKeyInfo) => void
  scanCursor: string
  totalKeys: number
  isLoading: boolean
  onLoadMore: () => void
}) {
  return (
    <div className="flex h-full flex-col overflow-hidden bg-[var(--axiom-panel)]">
      <div className="flex-1 overflow-auto">
        {keys.map((k) => (
          <div
            key={k.key}
            onClick={() => onSelectKey(k)}
            className={`flex cursor-pointer items-center gap-2 border-b border-[var(--axiom-border)] px-2 py-2 text-sm transition-colors hover:bg-white/5 ${
              selectedKey?.key === k.key ? 'bg-[var(--axiom-accent)]/10 border-l-2 border-l-[var(--axiom-accent)]' : ''
            }`}
            style={{ minHeight: 32 }}
          >
            <span
              className="shrink-0 rounded px-1 py-0.5 text-[10px] font-medium text-white"
              style={{ backgroundColor: TYPE_COLORS[k.type] || 'var(--axiom-text-muted)' }}
            >
              {typeLabel(k.type)}
            </span>
            <span className="min-w-0 truncate text-[var(--axiom-text)]" title={k.key}>
              {k.key}
            </span>
            {k.ttl >= 0 && (
              <span
                className={`ml-auto shrink-0 rounded px-1 text-[10px] ${
                  k.ttl === 0 ? 'bg-[var(--axiom-negative)] text-white' : 'bg-[var(--axiom-warning)]/20 text-[var(--axiom-warning)]'
                }`}
              >
                {ttlDisplay(k.ttl)}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--axiom-border)] p-2">
        <p className="text-[10px] text-[var(--axiom-text-muted)]">
          Showing {keys.length} of {totalKeys.toLocaleString()} keys
        </p>
        {scanCursor !== '0' && !isLoading && (
          <button
            type="button"
            onClick={onLoadMore}
            className="mt-1 w-full rounded border border-[var(--axiom-border)] py-1 text-xs text-[var(--axiom-text-secondary)] hover:bg-white/5"
          >
            Load more
          </button>
        )}
      </div>
    </div>
  )
}
