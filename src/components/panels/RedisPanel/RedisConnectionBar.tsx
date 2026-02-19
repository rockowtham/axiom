import React from 'react'
import { RefreshCw, Settings } from 'lucide-react'
import type { RedisProfile } from '@/store/redisStore'
import type { ConnectionStatus } from '@/store/redisStore'

interface RedisConnectionBarProps {
  profiles: RedisProfile[]
  activeProfile: RedisProfile | null
  activeProfileId: string | null
  connectionStatus: ConnectionStatus
  latencyMs: number
  currentDb: number
  dbList: { index: number; keys: number }[]
  onSelectProfile: (profileId: string) => void
  onSelectDb: (dbIndex: number) => void
  onRefresh: () => void
  onOpenSettings: () => void
  onReconnect: () => void
}

export function RedisConnectionBar({
  profiles,
  activeProfile,
  activeProfileId,
  connectionStatus,
  latencyMs,
  currentDb,
  dbList,
  onSelectProfile,
  onSelectDb,
  onRefresh,
  onOpenSettings,
  onReconnect,
}: RedisConnectionBarProps) {
  const [dropdownOpen, setDropdownOpen] = React.useState(false)

  return (
    <div
      className="flex h-12 items-center justify-between border-b border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-4"
      style={{ height: 48 }}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 rounded border border-[var(--axiom-border)] bg-[var(--axiom-bg)] px-3 py-1.5 text-sm text-[var(--axiom-text)]"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                connectionStatus === 'connected'
                  ? 'bg-[var(--axiom-positive)]'
                  : connectionStatus === 'error'
                    ? 'bg-[var(--axiom-negative)]'
                    : connectionStatus === 'connecting'
                      ? 'bg-[var(--axiom-warning)] animate-pulse'
                      : 'bg-[var(--axiom-text-muted)]'
              }`}
            />
            <span>
              {activeProfile
                ? `${activeProfile.name} (${activeProfile.host}:${activeProfile.port}/db${currentDb})`
                : 'No connection'}
            </span>
          </button>
          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setDropdownOpen(false)}
                aria-hidden
              />
              <ul className="absolute left-0 top-full z-20 mt-1 max-h-60 w-64 overflow-auto rounded border border-[var(--axiom-border)] bg-[var(--axiom-panel)] py-1 shadow-lg">
                {profiles.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProfile(p.id)
                        setDropdownOpen(false)
                      }}
                      className="w-full px-3 py-2 text-left text-sm text-[var(--axiom-text)] hover:bg-white/5"
                    >
                      {p.name} — {p.host}:{p.port}
                    </button>
                  </li>
                ))}
                <li className="border-t border-[var(--axiom-border)] pt-1 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenSettings()
                      setDropdownOpen(false)
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[var(--axiom-accent)]"
                  >
                    <Settings size={14} />
                    Add connection...
                  </button>
                </li>
              </ul>
            </>
          )}
        </div>
        {activeProfile && (
          <div className="flex gap-0.5">
            {(dbList.length ? dbList : Array.from({ length: 16 }, (_, i) => ({ index: i, keys: 0 })))
              .slice(0, 16)
              .map((d) => (
                <button
                  key={d.index}
                  type="button"
                  onClick={() => onSelectDb(d.index)}
                  className={`rounded px-2 py-1 text-xs ${
                    currentDb === d.index
                      ? 'bg-[var(--axiom-accent)] text-white'
                      : 'text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-[var(--axiom-text)]'
                  }`}
                  title={`db${d.index}: ${d.keys} keys`}
                >
                  {d.index}
                </button>
              ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        {connectionStatus === 'connected' && (
          <span className="flex items-center gap-1.5 text-xs text-[var(--axiom-text-secondary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--axiom-positive)]" />
            CONNECTED · {latencyMs}ms
          </span>
        )}
        {connectionStatus === 'disconnected' && (
          <span className="flex items-center gap-1.5 text-xs text-[var(--axiom-text-muted)]">
            <span className="h-2 w-2 rounded-full bg-[var(--axiom-text-muted)]" />
            DISCONNECTED
          </span>
        )}
        {connectionStatus === 'error' && (
          <button
            type="button"
            onClick={onReconnect}
            className="rounded border border-[var(--axiom-negative)] px-2 py-1 text-xs text-[var(--axiom-negative)]"
          >
            Reconnect
          </button>
        )}
        {connectionStatus === 'connecting' && (
          <span className="flex items-center gap-1.5 text-xs text-[var(--axiom-warning)]">
            <span className="h-2 w-2 rounded-full bg-[var(--axiom-warning)] animate-pulse" />
            CONNECTING...
          </span>
        )}
        <button
          type="button"
          onClick={onRefresh}
          className="rounded p-1.5 text-[var(--axiom-text-secondary)] hover:bg-white/10 hover:text-white"
          title="Refresh"
        >
          <RefreshCw size={18} />
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="rounded p-1.5 text-[var(--axiom-text-secondary)] hover:bg-white/10 hover:text-white"
          title="Settings"
        >
          <Settings size={18} />
        </button>
      </div>
    </div>
  )
}
