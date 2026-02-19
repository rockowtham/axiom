import React, { useState, useEffect, useCallback } from 'react'
import { Server } from 'lucide-react'
import { useRedis } from '@/hooks/useRedis'
import { useSettings } from '@/contexts/SettingsContext'
import { RedisConnectionBar } from './RedisConnectionBar'
import { RedisSearchBar } from './RedisSearchBar'
import { RedisKeyBrowser } from './RedisKeyBrowser'
import { RedisToolbar } from './RedisToolbar'
import { RedisValueViewer } from './RedisValueViewer'
import { RedisCliPanel } from './RedisCliPanel'
import { RedisSlowLogPanel } from './RedisSlowLogPanel'
import { RedisInfoPanel } from './RedisInfoPanel'
import { RedisMemoryStats } from './RedisMemoryStats'
import type { RedisKeyInfo } from '@/store/redisStore'

type BottomTab = 'cli' | 'pubsub' | 'slowlog' | 'info' | 'memory'

export function RedisPanel() {
  const { openSettings } = useSettings()
  const [search, setSearch] = useState('*')
  const [typeFilter, setTypeFilter] = useState('all')
  const [currentDb, setCurrentDb] = useState(0)
  const [dbList, setDbList] = useState<{ index: number; keys: number }[]>([])
  const [keyMeta, setKeyMeta] = useState<{ type: string; ttl: number; encoding: string; memoryBytes: number } | null>(null)
  const [bottomTab, setBottomTab] = useState<BottomTab>('cli')
  const [bottomOpen, setBottomOpen] = useState(false)
  const [serverInfo, setServerInfo] = useState<Record<string, string> | null>(null)
  const [slowLogEntries, setSlowLogEntries] = useState<unknown[]>([])

  const {
    profiles,
    activeProfile,
    activeProfileId,
    connectionStatus,
    latencyMs,
    keys,
    totalKeys,
    scanCursor,
    isScanning,
    selectedKey,
    selectedValue,
    isLoadingValue,
    error,
    loadProfiles,
    connect,
    disconnect,
    setActiveProfile,
    scanKeys,
    loadMoreKeys,
    selectKey,
    refreshKeys,
    loadValue,
    deleteKey,
    executeCommand,
    clearError,
  } = useRedis()

  const loadDbList = useCallback(async () => {
    if (typeof window === 'undefined' || !window.axiom?.redisDbList || !activeProfileId) return
    const res = await window.axiom.redisDbList(activeProfileId)
    setDbList(res.databases?.map((d) => ({ index: d.index, keys: d.keys })) ?? [])
  }, [activeProfileId])

  useEffect(() => {
    loadProfiles()
  }, [loadProfiles])

  useEffect(() => {
    if (activeProfile && connectionStatus === 'connected') {
      setCurrentDb(activeProfile.db ?? 0)
      loadDbList()
      scanKeys(search === '*' ? undefined : search, typeFilter === 'all' ? undefined : typeFilter)
    }
  }, [activeProfileId, connectionStatus, activeProfile?.db, loadDbList])

  useEffect(() => {
    if (selectedKey && activeProfileId) {
      loadValue(selectedKey.key)
      if (window.axiom?.redisKeyInfo) {
        window.axiom.redisKeyInfo({ profileId: activeProfileId, key: selectedKey.key }).then((info) => {
          setKeyMeta({
            type: info.type,
            ttl: info.ttl,
            encoding: info.encoding,
            memoryBytes: info.memoryBytes,
          })
        })
      }
    } else {
      setKeyMeta(null)
    }
  }, [selectedKey, activeProfileId, loadValue])

  useEffect(() => {
    if (!activeProfileId || connectionStatus !== 'connected') return
    const loadInfo = () => {
      if (window.axiom?.redisServerInfo) {
        window.axiom.redisServerInfo({ profileId: activeProfileId, section: bottomTab === 'info' ? 'all' : 'memory' }).then(setServerInfo)
      }
      if (window.axiom?.redisServerSlowlog) {
        window.axiom.redisServerSlowlog({ profileId: activeProfileId, count: 20 }).then((r) => setSlowLogEntries(r.entries || []))
      }
    }
    loadInfo()
    const t = setInterval(loadInfo, 5000)
    return () => clearInterval(t)
  }, [activeProfileId, connectionStatus, bottomTab])

  const handleSelectDb = useCallback(
    async (dbIndex: number) => {
      if (!activeProfileId || !window.axiom?.redisDbSelect) return
      await window.axiom.redisDbSelect({ profileId: activeProfileId, dbIndex })
      setCurrentDb(dbIndex)
      loadDbList()
      scanKeys()
    },
    [activeProfileId, loadDbList, scanKeys]
  )

  const handleOpenSettings = useCallback(() => {
    openSettings('redis')
  }, [openSettings])

  if (profiles.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8">
        <Server size={80} className="text-[var(--axiom-text-muted)] mb-4" />
        <h2 className="text-lg font-semibold text-[var(--axiom-text)]">No Redis connections configured</h2>
        <p className="mt-1 text-sm text-[var(--axiom-text-secondary)]">
          Add a connection in AXIOM · Settings to get started
        </p>
        <button
          type="button"
          onClick={handleOpenSettings}
          className="mt-4 rounded bg-[var(--axiom-accent)] px-4 py-2 text-sm font-medium text-white"
        >
          Open Settings
        </button>
      </div>
    )
  }

  if (!activeProfileId && profiles.length > 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8">
        <p className="text-sm text-[var(--axiom-text-secondary)]">Select a connection to start</p>
        <div className="mt-4 flex gap-2">
          {profiles.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => connect(p.id)}
              className="rounded border border-[var(--axiom-border)] px-4 py-2 text-sm text-[var(--axiom-text)] hover:bg-white/5"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-sm font-semibold text-[var(--axiom-text)]">AXIOM · REDIS</h1>
            <p className="text-xs text-[var(--axiom-text-muted)]">Redis Explorer &amp; Manager</p>
          </div>
          {activeProfile && (
            <span className="rounded-full border border-[var(--axiom-border)] px-2 py-0.5 text-[10px] text-[var(--axiom-text-muted)]">
              {activeProfile.name}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between border-b border-[var(--axiom-negative)] bg-[var(--axiom-negative)]/10 px-4 py-2 text-sm text-[var(--axiom-negative)]">
          <span>{error}</span>
          <button type="button" onClick={clearError} className="underline">
            Dismiss
          </button>
        </div>
      )}

      <RedisConnectionBar
        profiles={profiles}
        activeProfile={activeProfile}
        activeProfileId={activeProfileId}
        connectionStatus={connectionStatus}
        latencyMs={latencyMs}
        currentDb={currentDb}
        dbList={dbList}
        onSelectProfile={(id) => setActiveProfile(id)}
        onSelectDb={handleSelectDb}
        onRefresh={() => { refreshKeys(); loadDbList() }}
        onOpenSettings={handleOpenSettings}
        onReconnect={() => activeProfileId && connect(activeProfileId)}
      />

      <div className="flex flex-1 min-h-0">
        <div className="flex w-[30%] min-w-[200px] max-w-[400px] flex-col border-r border-[var(--axiom-border)]">
          <RedisSearchBar
            search={search}
            setSearch={setSearch}
            typeFilter={typeFilter}
            setTypeFilter={setTypeFilter}
            keyCount={totalKeys}
            onSearch={() => scanKeys(search === '*' ? undefined : search, typeFilter === 'all' ? undefined : typeFilter)}
          />
          <div className="flex-1 min-h-0">
            <RedisKeyBrowser
              keys={keys}
              selectedKey={selectedKey}
              onSelectKey={selectKey}
              scanCursor={scanCursor}
              totalKeys={totalKeys}
              isLoading={isScanning}
              onLoadMore={loadMoreKeys}
            />
          </div>
        </div>
        <div className="flex flex-1 flex-col min-w-0">
          <RedisToolbar
            selectedKey={selectedKey}
            keyInfo={keyMeta ?? undefined}
            onNewKey={() => {}}
            onRefresh={refreshKeys}
            onImport={() => {}}
            onExport={() => {}}
          />
          <div className="flex-1 min-h-0 overflow-auto">
            <RedisValueViewer
              keyInfo={selectedKey}
              keyMeta={keyMeta ?? undefined}
              value={selectedValue}
              isLoading={isLoadingValue}
              profileId={activeProfileId}
              onRefresh={refreshKeys}
              onValueChange={refreshKeys}
            />
          </div>
          <div className="border-t border-[var(--axiom-border)]">
            <div className="flex gap-1 border-b border-[var(--axiom-border)] px-2">
              {(['cli', 'slowlog', 'info', 'memory'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setBottomTab(tab)
                    setBottomOpen(true)
                  }}
                  className={`rounded-t px-3 py-1.5 text-xs ${
                    bottomTab === tab && bottomOpen
                      ? 'bg-[var(--axiom-panel)] text-[var(--axiom-accent)] border border-[var(--axiom-border)] border-b-0'
                      : 'text-[var(--axiom-text-muted)] hover:text-[var(--axiom-text)]'
                  }`}
                >
                  {tab.toUpperCase()}
                </button>
              ))}
            </div>
            {bottomOpen && (
              <div style={{ height: 200 }} className="overflow-hidden">
                {bottomTab === 'cli' && (
                  <RedisCliPanel
                    onExecute={executeCommand}
                    disabled={!activeProfileId || connectionStatus !== 'connected'}
                  />
                )}
                {bottomTab === 'slowlog' && <RedisSlowLogPanel entries={slowLogEntries} />}
                {bottomTab === 'info' && (
                  <RedisInfoPanel
                    info={serverInfo}
                  />
                )}
                {bottomTab === 'memory' && <RedisMemoryStats info={serverInfo} />}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
