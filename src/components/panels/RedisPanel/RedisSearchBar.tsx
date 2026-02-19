import React from 'react'
import { Search } from 'lucide-react'

const TYPE_PILLS = [
  { id: 'all', label: 'ALL' },
  { id: 'string', label: 'STR' },
  { id: 'hash', label: 'HASH' },
  { id: 'list', label: 'LIST' },
  { id: 'set', label: 'SET' },
  { id: 'zset', label: 'ZSET' },
  { id: 'stream', label: 'STRM' },
] as const

export function RedisSearchBar({
  search,
  setSearch,
  typeFilter,
  setTypeFilter,
  keyCount,
  onSearch,
}: {
  search: string
  setSearch: (v: string) => void
  typeFilter: string
  setTypeFilter: (v: string) => void
  keyCount: number
  onSearch: () => void
}) {
  return (
    <div className="border-b border-[var(--axiom-border)] p-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--axiom-text-muted)]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
            placeholder="Search keys... (glob: user:*)"
            className="w-full rounded border border-[var(--axiom-border)] bg-[var(--axiom-bg)] py-1.5 pl-8 pr-2 text-sm text-[var(--axiom-text)] placeholder:text-[var(--axiom-text-muted)]"
          />
        </div>
        <button
          type="button"
          onClick={onSearch}
          className="rounded bg-[var(--axiom-accent)] px-2 py-1.5 text-xs text-white"
        >
          Search
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <div className="flex gap-1 flex-wrap">
          {TYPE_PILLS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTypeFilter(id)}
              className={`rounded px-2 py-0.5 text-[10px] font-medium ${
                typeFilter === id
                  ? 'bg-[var(--axiom-accent)] text-white'
                  : 'text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-[var(--axiom-text)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-[10px] text-[var(--axiom-text-muted)]">
          {keyCount.toLocaleString()} keys
        </span>
      </div>
    </div>
  )
}
