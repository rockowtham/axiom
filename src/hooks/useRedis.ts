import { useState, useCallback, useEffect } from 'react'
import type { RedisProfile, RedisKeyInfo, ConnectionStatus } from '@/store/redisStore'

declare global {
  interface Window {
    axiom?: {
      redisConnect: (profile: RedisProfile) => Promise<{ success: boolean; error?: string; serverInfo?: string; pingMs?: number }>
      redisDisconnect: (profileId: string) => Promise<{ success: boolean }>
      redisPing: (profileId: string) => Promise<{ alive: boolean; latencyMs: number }>
      redisTest: (config: RedisProfile) => Promise<{ success: boolean; version?: string; pingMs?: number; error?: string }>
      redisScan: (args: { profileId: string; cursor: string; pattern?: string; count?: number; type?: string }) => Promise<{ nextCursor: string; keys: RedisKeyInfo[] }>
      redisScanAll: (args: { profileId: string; pattern?: string; type?: string }) => Promise<{ keys: RedisKeyInfo[]; total: number }>
      redisDbSize: (profileId: string) => Promise<{ count: number }>
      redisKeyInfo: (args: { profileId: string; key: string }) => Promise<{ type: string; ttl: number; encoding: string; idleTime: number; memoryBytes: number }>
      redisStringGet: (args: { profileId: string; key: string }) => Promise<{ value: string | null; type: string }>
      redisStringSet: (args: { profileId: string; key: string; value: string; ttl?: number; nx?: boolean; xx?: boolean }) => Promise<{ success: boolean }>
      redisHashGetAll: (args: { profileId: string; key: string }) => Promise<{ fields: { field: string; value: string }[] }>
      redisHashSet: (args: { profileId: string; key: string; field: string; value: string }) => Promise<{ success: boolean }>
      redisHashDelete: (args: { profileId: string; key: string; field: string }) => Promise<{ success: boolean }>
      redisListGetRange: (args: { profileId: string; key: string; start: number; stop: number }) => Promise<{ items: { index: number; value: string }[]; total: number }>
      redisListSet: (args: { profileId: string; key: string; index: number; value: string }) => Promise<{ success: boolean }>
      redisListPush: (args: { profileId: string; key: string; value: string; direction: 'left' | 'right' }) => Promise<{ success: boolean; newLength: number }>
      redisListRemove: (args: { profileId: string; key: string; index: number }) => Promise<{ success: boolean }>
      redisSetMembers: (args: { profileId: string; key: string; cursor?: string; count?: number }) => Promise<{ nextCursor: string; members: string[] }>
      redisSetAdd: (args: { profileId: string; key: string; member: string }) => Promise<{ success: boolean }>
      redisSetRemove: (args: { profileId: string; key: string; member: string }) => Promise<{ success: boolean }>
      redisZsetRange: (args: { profileId: string; key: string; start: number; stop: number; withScores?: boolean }) => Promise<{ members: { member: string; score: number }[]; total: number }>
      redisZsetAdd: (args: { profileId: string; key: string; score: number; member: string }) => Promise<{ success: boolean }>
      redisZsetRemove: (args: { profileId: string; key: string; member: string }) => Promise<{ success: boolean }>
      redisStreamRead: (args: { profileId: string; key: string; count?: number; start?: string; end?: string }) => Promise<{ entries: { id: string; fields: Record<string, string> }[] }>
      redisStreamInfo: (args: { profileId: string; key: string }) => Promise<unknown>
      redisKeyDelete: (args: { profileId: string; keys: string[] }) => Promise<{ deleted: number }>
      redisKeyRename: (args: { profileId: string; oldKey: string; newKey: string }) => Promise<{ success: boolean }>
      redisKeyExpire: (args: { profileId: string; key: string; seconds: number }) => Promise<{ success: boolean }>
      redisKeyPersist: (args: { profileId: string; key: string }) => Promise<{ success: boolean }>
      redisServerInfo: (args: { profileId: string; section?: string }) => Promise<Record<string, string> | null>
      redisServerSlowlog: (args: { profileId: string; count?: number }) => Promise<{ entries: unknown[] }>
      redisDbSelect: (args: { profileId: string; dbIndex: number }) => Promise<{ success: boolean; keyCount: number }>
      redisDbList: (profileId: string) => Promise<{ databases: { index: number; keys: number; expires: number; avgTtl: number }[] }>
      redisCliExecute: (args: { profileId: string; command: string }) => Promise<{ result: unknown; type: string }>
      redisProfilesGet: () => Promise<{ profiles: RedisProfile[]; activeProfileId: string | null }>
      redisProfilesSave: (profiles: RedisProfile[]) => Promise<{ success: boolean }>
      redisProfilesSetActive: (profileId: string | null) => Promise<void>
    }
  }
}

export function useRedis() {
  const [profiles, setProfiles] = useState<RedisProfile[]>([])
  const [activeProfileId, setActiveProfileIdState] = useState<string | null>(null)
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected')
  const [latencyMs, setLatencyMs] = useState(0)
  const [keys, setKeys] = useState<RedisKeyInfo[]>([])
  const [totalKeys, setTotalKeys] = useState(0)
  const [scanCursor, setScanCursor] = useState('0')
  const [isScanning, setIsScanning] = useState(false)
  const [selectedKey, setSelectedKey] = useState<RedisKeyInfo | null>(null)
  const [selectedValue, setSelectedValue] = useState<unknown>(null)
  const [isLoadingValue, setIsLoadingValue] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || null

  const loadProfiles = useCallback(async () => {
    if (typeof window === 'undefined' || !window.axiom?.redisProfilesGet) return
    const { profiles: p, activeProfileId: aid } = await window.axiom.redisProfilesGet()
    setProfiles(p || [])
    setActiveProfileIdState(aid || null)
  }, [])

  useEffect(() => {
    loadProfiles()
  }, [loadProfiles])

  const connect = useCallback(
    async (profileId: string) => {
      const profile = profiles.find((p) => p.id === profileId)
      if (!profile || !window.axiom?.redisConnect) return
      setConnectionStatus('connecting')
      setError(null)
      const res = await window.axiom.redisConnect(profile)
      if (res.success) {
        setConnectionStatus('connected')
        setActiveProfileIdState(profileId)
        if (res.pingMs != null) setLatencyMs(res.pingMs)
        if (window.axiom.redisProfilesSetActive) await window.axiom.redisProfilesSetActive(profileId)
        await loadProfiles()
      } else {
        setConnectionStatus('error')
        setError(res.error || 'Connection failed')
      }
    },
    [profiles, loadProfiles]
  )

  const disconnect = useCallback(async (profileId: string) => {
    if (!window.axiom?.redisDisconnect) return
    await window.axiom.redisDisconnect(profileId)
    setConnectionStatus('disconnected')
    if (activeProfileId === profileId) {
      setActiveProfileIdState(null)
      setKeys([])
      setTotalKeys(0)
      setSelectedKey(null)
      setSelectedValue(null)
    }
  }, [activeProfileId])

  const selectDatabase = useCallback(
    async (dbIndex: number) => {
      if (!activeProfileId || !window.axiom?.redisDbSelect) return
      const res = await window.axiom.redisDbSelect({ profileId: activeProfileId, dbIndex })
      if (res.success) {
        setTotalKeys(res.keyCount)
        setKeys([])
        setScanCursor('0')
      }
    },
    [activeProfileId]
  )

  const scanKeys = useCallback(
    async (pattern?: string, type?: string) => {
      if (!activeProfileId || !window.axiom?.redisScan) return
      setIsScanning(true)
      setError(null)
      try {
        const res = await window.axiom.redisScan({
          profileId: activeProfileId,
          cursor: '0',
          pattern: pattern || '*',
          count: activeProfile?.scanCount ?? 200,
          type,
        })
        setKeys(res.keys)
        setScanCursor(res.nextCursor)
        const sizeRes = await window.axiom.redisDbSize(activeProfileId)
        setTotalKeys(sizeRes.count)
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
      } finally {
        setIsScanning(false)
      }
    },
    [activeProfileId, activeProfile?.scanCount]
  )

  const loadMoreKeys = useCallback(async () => {
    if (!activeProfileId || !window.axiom?.redisScan || scanCursor === '0') return
    setIsScanning(true)
    try {
      const res = await window.axiom.redisScan({
        profileId: activeProfileId,
        cursor: scanCursor,
        pattern: '*',
        count: activeProfile?.scanCount ?? 200,
      })
      setKeys((prev) => [...prev, ...res.keys])
      setScanCursor(res.nextCursor)
    } finally {
      setIsScanning(false)
    }
  }, [activeProfileId, scanCursor, activeProfile?.scanCount])

  const selectKey = useCallback((key: RedisKeyInfo | null) => {
    setSelectedKey(key)
    setSelectedValue(null)
  }, [])

  const loadValue = useCallback(
    async (key: string) => {
      if (!activeProfileId || !window.axiom) return
      setIsLoadingValue(true)
      try {
        const info = await window.axiom.redisKeyInfo({ profileId: activeProfileId, key })
        if (info.type === 'string') {
          const r = await window.axiom.redisStringGet({ profileId: activeProfileId, key })
          setSelectedValue(r)
        } else if (info.type === 'hash') {
          const r = await window.axiom.redisHashGetAll({ profileId: activeProfileId, key })
          setSelectedValue(r)
        } else if (info.type === 'list') {
          const r = await window.axiom.redisListGetRange({
            profileId: activeProfileId,
            key,
            start: 0,
            stop: 99,
          })
          setSelectedValue(r)
        } else if (info.type === 'set') {
          const r = await window.axiom.redisSetMembers({ profileId: activeProfileId, key, count: 100 })
          setSelectedValue(r)
        } else if (info.type === 'zset') {
          const r = await window.axiom.redisZsetRange({
            profileId: activeProfileId,
            key,
            start: 0,
            stop: 99,
            withScores: true,
          })
          setSelectedValue(r)
        } else if (info.type === 'stream') {
          const r = await window.axiom.redisStreamRead({
            profileId: activeProfileId,
            key,
            count: 50,
          })
          setSelectedValue(r)
        } else {
          setSelectedValue(null)
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
      } finally {
        setIsLoadingValue(false)
      }
    },
    [activeProfileId]
  )

  const refreshKeys = useCallback(() => {
    scanKeys()
  }, [scanKeys])

  const deleteKey = useCallback(
    async (keysToDelete: string[]) => {
      if (!activeProfileId || !window.axiom?.redisKeyDelete) return
      await window.axiom.redisKeyDelete({ profileId: activeProfileId, keys: keysToDelete })
      if (selectedKey && keysToDelete.includes(selectedKey.key)) {
        setSelectedKey(null)
        setSelectedValue(null)
      }
      refreshKeys()
    },
    [activeProfileId, selectedKey, refreshKeys]
  )

  const setTTL = useCallback(
    async (key: string, seconds: number) => {
      if (!activeProfileId || !window.axiom?.redisKeyExpire) return
      await window.axiom.redisKeyExpire({ profileId: activeProfileId, key, seconds })
      refreshKeys()
    },
    [activeProfileId, refreshKeys]
  )

  const persistKey = useCallback(
    async (key: string) => {
      if (!activeProfileId || !window.axiom?.redisKeyPersist) return
      await window.axiom.redisKeyPersist({ profileId: activeProfileId, key })
      refreshKeys()
    },
    [activeProfileId, refreshKeys]
  )

  const executeCommand = useCallback(
    async (cmd: string) => {
      if (!activeProfileId || !window.axiom?.redisCliExecute) return { result: null, type: 'error' }
      return window.axiom.redisCliExecute({ profileId: activeProfileId, command: cmd })
    },
    [activeProfileId]
  )

  const setActiveProfile = useCallback(
    async (profileId: string | null) => {
      if (typeof window === 'undefined' || !window.axiom?.redisProfilesSetActive) return
      await window.axiom.redisProfilesSetActive(profileId)
      setActiveProfileIdState(profileId)
      if (profileId) {
        await connect(profileId)
      }
    },
    [connect]
  )

  return {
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
    selectDatabase,
    scanKeys,
    loadMoreKeys,
    selectKey,
    refreshKeys,
    loadValue,
    deleteKey,
    setTTL,
    persistKey,
    executeCommand,
    clearError: () => setError(null),
  }
}
