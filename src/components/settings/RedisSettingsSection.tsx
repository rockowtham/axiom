import React, { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import type { RedisProfile } from '@/store/redisStore'

declare global {
  interface Window {
    axiom?: {
      redisProfilesGet: () => Promise<{ profiles: RedisProfile[]; activeProfileId: string | null }>
      redisProfilesSave: (profiles: RedisProfile[]) => Promise<{ success: boolean }>
      redisTest: (config: RedisProfile) => Promise<{ success: boolean; version?: string; pingMs?: number; error?: string }>
    }
  }
}

export function RedisSettingsSection() {
  const [profiles, setProfiles] = useState<RedisProfile[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)
  const [form, setForm] = useState<Partial<RedisProfile>>({
    name: '',
    host: '127.0.0.1',
    port: 6379,
    password: '',
    username: '',
    db: 0,
    tls: false,
    ssh: false,
    mode: 'standalone',
    timeout: 5000,
    commandTimeout: 10000,
    maxRetries: 3,
    keySeparator: ':',
    scanCount: 200,
    readOnly: false,
  })

  useEffect(() => {
    if (typeof window !== 'undefined' && window.axiom?.redisProfilesGet) {
      window.axiom.redisProfilesGet().then(({ profiles: p, activeProfileId: aid }) => {
        setProfiles(p || [])
        setActiveId(aid || null)
      })
    }
  }, [])

  const loadProfiles = async () => {
    if (window.axiom?.redisProfilesGet) {
      const { profiles: p, activeProfileId: aid } = await window.axiom.redisProfilesGet()
      setProfiles(p || [])
      setActiveId(aid || null)
    }
  }

  const handleTest = async () => {
    if (!window.axiom?.redisTest) return
    const config: RedisProfile = {
      id: 'test',
      name: form.name || 'Test',
      host: form.host || '127.0.0.1',
      port: form.port ?? 6379,
      password: form.password,
      username: form.username,
      db: form.db ?? 0,
      tls: form.tls,
      mode: form.mode || 'standalone',
      timeout: form.timeout,
      commandTimeout: form.commandTimeout,
      maxRetries: form.maxRetries,
      keySeparator: form.keySeparator,
      scanCount: form.scanCount,
      readOnly: form.readOnly,
    }
    setTestResult(null)
    const res = await window.axiom.redisTest(config)
    if (res.success) {
      setTestResult({ success: true, message: `Connected — ${res.version} (${res.pingMs}ms)` })
    } else {
      setTestResult({ success: false, message: res.error || 'Connection failed' })
    }
  }

  const handleSave = async () => {
    const id = editingId || `redis-${Date.now()}`
    const newProfile: RedisProfile = {
      id,
      name: form.name || 'Unnamed',
      host: form.host || '127.0.0.1',
      port: form.port ?? 6379,
      password: form.password,
      username: form.username,
      db: form.db ?? 0,
      tls: form.tls,
      tlsConfig: form.tlsConfig,
      ssh: form.ssh,
      sshConfig: form.sshConfig,
      mode: form.mode || 'standalone',
      sentinelName: form.sentinelName,
      timeout: form.timeout ?? 5000,
      commandTimeout: form.commandTimeout ?? 10000,
      maxRetries: form.maxRetries ?? 3,
      keySeparator: form.keySeparator ?? ':',
      scanCount: form.scanCount ?? 200,
      readOnly: form.readOnly ?? false,
      lastConnected: undefined,
      color: form.color,
    }
    const next = editingId
      ? profiles.map((p) => (p.id === editingId ? newProfile : p))
      : [...profiles, newProfile]
    if (window.axiom?.redisProfilesSave) {
      await window.axiom.redisProfilesSave(next)
      await loadProfiles()
    }
    setShowForm(false)
    setEditingId(null)
    setForm({ name: '', host: '127.0.0.1', port: 6379, db: 0, mode: 'standalone' })
  }

  const handleDelete = async (profileId: string) => {
    const next = profiles.filter((p) => p.id !== profileId)
    if (window.axiom?.redisProfilesSave) {
      await window.axiom.redisProfilesSave(next)
      await loadProfiles()
    }
  }

  const handleEdit = (p: RedisProfile) => {
    setForm(p)
    setEditingId(p.id)
    setShowForm(true)
  }

  return (
    <div id="axiom-settings-redis" className="border-t border-[var(--axiom-border)] pt-4 mt-4">
      <h3 className="text-sm font-semibold text-[var(--axiom-text)]">
        AXIOM · REDIS — Connection Profiles
      </h3>
      <p className="text-xs text-[var(--axiom-text-secondary)] mt-1">
        Manage multiple Redis server connections
      </p>

      <div className="mt-3 space-y-2">
        {profiles.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between rounded-lg border border-[var(--axiom-border)] bg-[var(--axiom-bg)] p-3"
          >
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  activeId === p.id ? 'bg-[var(--axiom-positive)]' : 'bg-[var(--axiom-text-muted)]'
                }`}
              />
              <span className="font-medium text-[var(--axiom-text)]">{p.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--axiom-text-muted)]">
                {p.host}:{p.port} · db{p.db}
                {p.tls && ' · TLS'}
              </span>
              <button
                type="button"
                onClick={() => handleEdit(p)}
                className="rounded p-1 text-[var(--axiom-text-secondary)] hover:bg-white/10"
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p.id)}
                className="rounded p-1 text-[var(--axiom-negative)] hover:bg-white/10"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {!showForm ? (
        <button
          type="button"
          onClick={() => {
            setForm({
              name: '',
              host: '127.0.0.1',
              port: 6379,
              password: '',
              db: 0,
              mode: 'standalone',
            })
            setEditingId(null)
            setShowForm(true)
          }}
          className="mt-3 flex items-center gap-2 rounded border border-dashed border-[var(--axiom-border)] px-3 py-2 text-sm text-[var(--axiom-text-secondary)] hover:bg-white/5 hover:text-[var(--axiom-text)]"
        >
          <Plus size={16} />
          ADD NEW CONNECTION
        </button>
      ) : (
        <div className="mt-4 rounded-lg border border-[var(--axiom-border)] bg-[var(--axiom-bg)] p-4 space-y-3">
          <input
            type="text"
            placeholder="Profile Name"
            value={form.name || ''}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full rounded border border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-3 py-2 text-sm text-[var(--axiom-text)]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Host"
              value={form.host || ''}
              onChange={(e) => setForm((f) => ({ ...f, host: e.target.value }))}
              className="rounded border border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-3 py-2 text-sm text-[var(--axiom-text)]"
            />
            <input
              type="number"
              placeholder="Port"
              value={form.port ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, port: parseInt(e.target.value, 10) || 6379 }))}
              className="rounded border border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-3 py-2 text-sm text-[var(--axiom-text)]"
            />
          </div>
          <input
            type="password"
            placeholder="Password"
            value={form.password || ''}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            className="w-full rounded border border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-3 py-2 text-sm text-[var(--axiom-text)]"
          />
          <input
            type="number"
            placeholder="Database Index (0-15)"
            min={0}
            max={15}
            value={form.db ?? 0}
            onChange={(e) => setForm((f) => ({ ...f, db: parseInt(e.target.value, 10) || 0 }))}
            className="w-full rounded border border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-3 py-2 text-sm text-[var(--axiom-text)]"
          />
          {testResult && (
            <p
              className={`text-xs ${testResult.success ? 'text-[var(--axiom-positive)]' : 'text-[var(--axiom-negative)]'}`}
            >
              {testResult.message}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleTest}
              className="rounded bg-[var(--axiom-panel)] px-3 py-1.5 text-sm text-[var(--axiom-text)] border border-[var(--axiom-border)]"
            >
              Test Connection
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded bg-[var(--axiom-accent)] px-3 py-1.5 text-sm text-white"
            >
              Save Profile
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false)
                setEditingId(null)
                setTestResult(null)
              }}
              className="rounded border border-[var(--axiom-border)] px-3 py-1.5 text-sm text-[var(--axiom-text-secondary)]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
