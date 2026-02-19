import { ipcMain } from 'electron'
import Redis from 'ioredis'
import Store from 'electron-store'

const connections = new Map<string, Redis>()
const store = new Store<Record<string, unknown>>()

export interface RedisProfile {
  id: string
  name: string
  host: string
  port: number
  password?: string
  username?: string
  db: number
  tls?: boolean
  tlsConfig?: { ca?: string; cert?: string; key?: string; rejectUnauthorized?: boolean }
  ssh?: boolean
  sshConfig?: { host: string; port: number; username: string; keyPath: string }
  mode?: 'standalone' | 'sentinel' | 'cluster'
  sentinelName?: string
  timeout?: number
  commandTimeout?: number
  maxRetries?: number
  keySeparator?: string
  scanCount?: number
  readOnly?: boolean
  lastConnected?: string
  color?: string
}

function getRedisOptions(profile: RedisProfile): Redis.RedisOptions {
  const opts: Redis.RedisOptions = {
    host: profile.host,
    port: profile.port,
    db: profile.db ?? 0,
    password: profile.password || undefined,
    username: profile.username || undefined,
    connectTimeout: profile.timeout ?? 5000,
    commandTimeout: profile.commandTimeout ?? 10000,
    maxRetriesPerRequest: profile.maxRetries ?? 3,
    enableReadyCheck: true,
    lazyConnect: true,
  }
  if (profile.tls) {
    opts.tls = {
      ca: profile.tlsConfig?.ca,
      cert: profile.tlsConfig?.cert,
      key: profile.tlsConfig?.key,
      rejectUnauthorized: profile.tlsConfig?.rejectUnauthorized ?? true,
    }
  }
  return opts
}

export function registerRedisHandlers(): void {
  ipcMain.handle('axiom:redis:connect', async (_, profile: RedisProfile) => {
    const existing = connections.get(profile.id)
    if (existing) {
      try {
        existing.disconnect()
      } catch {}
      connections.delete(profile.id)
    }
    try {
      const client = new Redis(getRedisOptions(profile))
      await client.connect()
      const start = Date.now()
      await client.ping()
      const pingMs = Date.now() - start
      const info = await client.info('server')
      const versionMatch = info.match(/redis_version:([^\r\n]+)/)
      const serverInfo = versionMatch ? versionMatch[1].trim() : 'unknown'
      connections.set(profile.id, client)
      const profiles = (store.get('axiom.redis.profiles') as RedisProfile[]) || []
      const idx = profiles.findIndex((p) => p.id === profile.id)
      const updated = { ...profile, lastConnected: new Date().toISOString() }
      if (idx >= 0) {
        profiles[idx] = updated
      } else {
        profiles.push(updated)
      }
      store.set('axiom.redis.profiles', profiles)
      return { success: true, profileId: profile.id, serverInfo, pingMs }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
      }
    }
  })

  ipcMain.handle('axiom:redis:disconnect', async (_, profileId: string) => {
    const client = connections.get(profileId)
    if (client) {
      try {
        client.disconnect()
      } catch {}
      connections.delete(profileId)
    }
    return { success: true }
  })

  ipcMain.handle('axiom:redis:ping', async (_, profileId: string) => {
    const client = connections.get(profileId)
    if (!client) return { alive: false, latencyMs: 0 }
    try {
      const start = Date.now()
      await client.ping()
      return { alive: true, latencyMs: Date.now() - start }
    } catch {
      return { alive: false, latencyMs: 0 }
    }
  })

  ipcMain.handle('axiom:redis:test', async (_, profileConfig: RedisProfile) => {
    try {
      const client = new Redis(getRedisOptions(profileConfig))
      await client.connect()
      const start = Date.now()
      await client.ping()
      const pingMs = Date.now() - start
      const info = await client.info('server')
      const versionMatch = info.match(/redis_version:([^\r\n]+)/)
      const version = versionMatch ? versionMatch[1].trim() : 'unknown'
      client.disconnect()
      return { success: true, version, pingMs }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
      }
    }
  })

  ipcMain.handle(
    'axiom:redis:scan',
    async (
      _,
      args: {
        profileId: string
        cursor: string
        pattern?: string
        count?: number
        type?: string
      }
    ) => {
      const client = connections.get(args.profileId)
      if (!client) return { nextCursor: '0', keys: [] }
      const count = args.count ?? 200
      let cursor = args.cursor || '0'
      const keys: { key: string; type: string; ttl: number; size?: number }[] = []
      const scanOpts: string[] = ['MATCH', args.pattern || '*', 'COUNT', String(count)]
      if (args.type) scanOpts.push('TYPE', args.type)
      const [next, keyList] = await client.scan(cursor, ...scanOpts)
      cursor = next
      for (const key of keyList) {
        const type = await client.type(key)
        let ttl = -1
        try {
          ttl = await client.ttl(key)
        } catch {}
        keys.push({ key, type, ttl })
      }
      return { nextCursor: cursor, keys }
    }
  )

  ipcMain.handle(
    'axiom:redis:scanAll',
    async (
      _,
      args: { profileId: string; pattern?: string; type?: string }
    ) => {
      const client = connections.get(args.profileId)
      if (!client) return { keys: [], total: 0 }
      const keys: { key: string; type: string; ttl: number }[] = []
      let cursor = '0'
      const count = 200
      do {
        const scanOpts: string[] = ['MATCH', args.pattern || '*', 'COUNT', String(count)]
        if (args.type) scanOpts.push('TYPE', args.type)
        const [next, keyList] = await client.scan(cursor, ...scanOpts)
        cursor = next
        for (const key of keyList) {
          const type = await client.type(key)
          let ttl = -1
          try {
            ttl = await client.ttl(key)
          } catch {}
          keys.push({ key, type, ttl })
        }
      } while (cursor !== '0')
      return { keys, total: keys.length }
    }
  )

  ipcMain.handle('axiom:redis:dbsize', async (_, profileId: string) => {
    const client = connections.get(profileId)
    if (!client) return { count: 0 }
    const count = await client.dbsize()
    return { count }
  })

  ipcMain.handle(
    'axiom:redis:keyInfo',
    async (_, args: { profileId: string; key: string }) => {
      const client = connections.get(args.profileId)
      if (!client) return { type: 'none', ttl: -1, encoding: '', idleTime: 0, memoryBytes: 0 }
      try {
        const type = await client.type(args.key)
        let ttl = -1
        try {
          ttl = await client.ttl(args.key)
        } catch {}
        let encoding = ''
        let idleTime = 0
        let memoryBytes = 0
        try {
          const obj = await client.send_command('OBJECT', 'ENCODING', args.key)
          encoding = String(obj || '')
        } catch {}
        try {
          const idle = await client.send_command('OBJECT', 'IDLETIME', args.key)
          idleTime = Number(idle) || 0
        } catch {}
        try {
          const mem = await client.send_command('MEMORY', 'USAGE', args.key)
          memoryBytes = Number(mem) || 0
        } catch {}
        return { type, ttl, encoding, idleTime, memoryBytes }
      } catch {
        return { type: 'none', ttl: -1, encoding: '', idleTime: 0, memoryBytes: 0 }
      }
    }
  )

  ipcMain.handle(
    'axiom:redis:string:get',
    async (_, args: { profileId: string; key: string }) => {
      const client = connections.get(args.profileId)
      if (!client) return { value: null, type: 'string' }
      const value = await client.get(args.key)
      return { value, type: 'string' }
    }
  )

  ipcMain.handle(
    'axiom:redis:string:set',
    async (
      _,
      args: {
        profileId: string
        key: string
        value: string
        ttl?: number
        nx?: boolean
        xx?: boolean
      }
    ) => {
      const client = connections.get(args.profileId)
      if (!client) return { success: false }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { success: false }
      let cmd = ['SET', args.key, args.value]
      if (args.ttl != null && args.ttl > 0) cmd = cmd.concat('EX', String(args.ttl))
      if (args.nx) cmd.push('NX')
      if (args.xx) cmd.push('XX')
      await client.call(...cmd)
      return { success: true }
    }
  )

  ipcMain.handle(
    'axiom:redis:hash:getAll',
    async (_, args: { profileId: string; key: string }) => {
      const client = connections.get(args.profileId)
      if (!client) return { fields: [] }
      const raw = await client.hgetall(args.key)
      const fields = Object.entries(raw || {}).map(([field, value]) => ({ field, value }))
      return { fields }
    }
  )

  ipcMain.handle(
    'axiom:redis:hash:set',
    async (
      _,
      args: { profileId: string; key: string; field: string; value: string }
    ) => {
      const client = connections.get(args.profileId)
      if (!client) return { success: false }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { success: false }
      await client.hset(args.key, args.field, args.value)
      return { success: true }
    }
  )

  ipcMain.handle(
    'axiom:redis:hash:delete',
    async (_, args: { profileId: string; key: string; field: string }) => {
      const client = connections.get(args.profileId)
      if (!client) return { success: false }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { success: false }
      await client.hdel(args.key, args.field)
      return { success: true }
    }
  )

  ipcMain.handle(
    'axiom:redis:list:getRange',
    async (
      _,
      args: { profileId: string; key: string; start: number; stop: number }
    ) => {
      const client = connections.get(args.profileId)
      if (!client) return { items: [], total: 0 }
      const items = await client.lrange(args.key, args.start, args.stop)
      const total = await client.llen(args.key)
      return {
        items: items.map((value, i) => ({ index: args.start + i, value })),
        total,
      }
    }
  )

  ipcMain.handle(
    'axiom:redis:list:set',
    async (
      _,
      args: { profileId: string; key: string; index: number; value: string }
    ) => {
      const client = connections.get(args.profileId)
      if (!client) return { success: false }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { success: false }
      await client.lset(args.key, args.index, args.value)
      return { success: true }
    }
  )

  ipcMain.handle(
    'axiom:redis:list:push',
    async (
      _,
      args: { profileId: string; key: string; value: string; direction: 'left' | 'right' }
    ) => {
      const client = connections.get(args.profileId)
      if (!client) return { success: false, newLength: 0 }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { success: false, newLength: 0 }
      if (args.direction === 'left') {
        const len = await client.lpush(args.key, args.value)
        return { success: true, newLength: len }
      } else {
        const len = await client.rpush(args.key, args.value)
        return { success: true, newLength: len }
      }
    }
  )

  ipcMain.handle(
    'axiom:redis:list:remove',
    async (_, args: { profileId: string; key: string; index: number }) => {
      const client = connections.get(args.profileId)
      if (!client) return { success: false }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { success: false }
      const value = await client.lindex(args.key, args.index)
      if (value != null) await client.lrem(args.key, 1, value)
      return { success: true }
    }
  )

  ipcMain.handle(
    'axiom:redis:set:members',
    async (
      _,
      args: { profileId: string; key: string; cursor?: string; count?: number }
    ) => {
      const client = connections.get(args.profileId)
      if (!client) return { nextCursor: '0', members: [] }
      const cursor = args.cursor || '0'
      const count = args.count ?? 100
      const [next, members] = await client.sscan(args.key, cursor, 'COUNT', count)
      return { nextCursor: next, members }
    }
  )

  ipcMain.handle(
    'axiom:redis:set:add',
    async (_, args: { profileId: string; key: string; member: string }) => {
      const client = connections.get(args.profileId)
      if (!client) return { success: false }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { success: false }
      await client.sadd(args.key, args.member)
      return { success: true }
    }
  )

  ipcMain.handle(
    'axiom:redis:set:remove',
    async (_, args: { profileId: string; key: string; member: string }) => {
      const client = connections.get(args.profileId)
      if (!client) return { success: false }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { success: false }
      await client.srem(args.key, args.member)
      return { success: true }
    }
  )

  ipcMain.handle(
    'axiom:redis:zset:range',
    async (
      _,
      args: {
        profileId: string
        key: string
        start: number
        stop: number
        withScores?: boolean
      }
    ) => {
      const client = connections.get(args.profileId)
      if (!client) return { members: [], total: 0 }
      const total = await client.zcard(args.key)
      if (args.withScores) {
        const raw = await client.zrange(args.key, args.start, args.stop, 'WITHSCORES')
        const members: { member: string; score: number }[] = []
        for (let i = 0; i < raw.length; i += 2) {
          members.push({ member: raw[i], score: parseFloat(raw[i + 1] || '0') })
        }
        return { members, total }
      } else {
        const arr = await client.zrange(args.key, args.start, args.stop)
        return {
          members: arr.map((member) => ({ member, score: 0 })),
          total,
        }
      }
    }
  )

  ipcMain.handle(
    'axiom:redis:zset:add',
    async (
      _,
      args: { profileId: string; key: string; score: number; member: string }
    ) => {
      const client = connections.get(args.profileId)
      if (!client) return { success: false }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { success: false }
      await client.zadd(args.key, args.score, args.member)
      return { success: true }
    }
  )

  ipcMain.handle(
    'axiom:redis:zset:remove',
    async (_, args: { profileId: string; key: string; member: string }) => {
      const client = connections.get(args.profileId)
      if (!client) return { success: false }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { success: false }
      await client.zrem(args.key, args.member)
      return { success: true }
    }
  )

  ipcMain.handle(
    'axiom:redis:stream:read',
    async (
      _,
      args: {
        profileId: string
        key: string
        count?: number
        start?: string
        end?: string
      }
    ) => {
      const client = connections.get(args.profileId)
      if (!client) return { entries: [] }
      const start = args.start || '-'
      const end = args.end || '+'
      const count = args.count ?? 50
      const raw = await client.xrange(args.key, start, end, 'COUNT', count)
      const entries = raw.map(([id, fields]) => {
        const obj: Record<string, string> = {}
        for (let i = 0; i < fields.length; i += 2) {
          obj[fields[i]] = fields[i + 1]
        }
        return { id, fields: obj }
      })
      return { entries }
    }
  )

  ipcMain.handle(
    'axiom:redis:stream:info',
    async (_, args: { profileId: string; key: string }) => {
      const client = connections.get(args.profileId)
      if (!client) return null
      try {
        const info = await client.xinfo('STREAM', args.key)
        return info
      } catch {
        return null
      }
    }
  )

  ipcMain.handle(
    'axiom:redis:key:delete',
    async (_, args: { profileId: string; keys: string[] }) => {
      const client = connections.get(args.profileId)
      if (!client || args.keys.length === 0) return { deleted: 0 }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { deleted: 0 }
      const deleted = await client.del(...args.keys)
      return { deleted }
    }
  )

  ipcMain.handle(
    'axiom:redis:key:rename',
    async (_, args: { profileId: string; oldKey: string; newKey: string }) => {
      const client = connections.get(args.profileId)
      if (!client) return { success: false }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { success: false }
      await client.rename(args.oldKey, args.newKey)
      return { success: true }
    }
  )

  ipcMain.handle(
    'axiom:redis:key:expire',
    async (_, args: { profileId: string; key: string; seconds: number }) => {
      const client = connections.get(args.profileId)
      if (!client) return { success: false }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { success: false }
      if (args.seconds === -1) {
        await client.persist(args.key)
      } else {
        await client.expire(args.key, args.seconds)
      }
      return { success: true }
    }
  )

  ipcMain.handle(
    'axiom:redis:key:persist',
    async (_, args: { profileId: string; key: string }) => {
      const client = connections.get(args.profileId)
      if (!client) return { success: false }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      if (profile?.readOnly) return { success: false }
      await client.persist(args.key)
      return { success: true }
    }
  )

  ipcMain.handle(
    'axiom:redis:server:info',
    async (_, args: { profileId: string; section?: string }) => {
      const client = connections.get(args.profileId)
      if (!client) return null
      const section = args.section || 'all'
      const raw = await client.info(section)
      const lines = raw.split(/\r?\n/)
      const result: Record<string, string> = {}
      let currentSection = ''
      for (const line of lines) {
        if (line.startsWith('#')) {
          currentSection = line.slice(1).trim()
          continue
        }
        const eq = line.indexOf(':')
        if (eq > 0) {
          const k = line.slice(0, eq).trim()
          const v = line.slice(eq + 1).trim()
          result[k] = v
        }
      }
      return result
    }
  )

  ipcMain.handle(
    'axiom:redis:server:slowlog',
    async (_, args: { profileId: string; count?: number }) => {
      const client = connections.get(args.profileId)
      if (!client) return { entries: [] }
      const count = args.count ?? 100
      const raw = await client.slowlog('GET', count)
      const entries = (raw as unknown[]).map((entry: unknown) => {
        const arr = entry as unknown[]
        return {
          id: arr[0],
          timestamp: arr[1],
          duration: arr[2],
          command: (arr[3] as string[]).join(' '),
        }
      })
      return { entries }
    }
  )

  ipcMain.handle('axiom:redis:db:select', async (_, args: { profileId: string; dbIndex: number }) => {
    const client = connections.get(args.profileId)
    if (!client) return { success: false, keyCount: 0 }
    await client.select(args.dbIndex)
    const count = await client.dbsize()
    return { success: true, keyCount: count }
  })

  ipcMain.handle('axiom:redis:db:list', async (_, profileId: string) => {
    const client = connections.get(profileId)
    if (!client) return { databases: [] }
    const info = await client.info('keyspace')
    const databases: { index: number; keys: number; expires: number; avgTtl: number }[] = []
    const re = /db(\d+):keys=(\d+),expires=(\d+),avg_ttl=(\d+)/
    for (const line of info.split(/\r?\n/)) {
      const m = line.match(re)
      if (m) {
        databases.push({
          index: parseInt(m[1], 10),
          keys: parseInt(m[2], 10),
          expires: parseInt(m[3], 10),
          avgTtl: parseInt(m[4], 10),
        })
      }
    }
    for (let i = 0; i < 16; i++) {
      if (!databases.find((d) => d.index === i)) {
        databases.push({ index: i, keys: 0, expires: 0, avgTtl: 0 })
      }
    }
    databases.sort((a, b) => a.index - b.index)
    return { databases }
  })

  ipcMain.handle(
    'axiom:redis:cli:execute',
    async (_, args: { profileId: string; command: string }) => {
      const client = connections.get(args.profileId)
      if (!client) return { result: null, type: 'error' }
      const profile = (store.get('axiom.redis.profiles') as RedisProfile[])?.find(
        (p) => p.id === args.profileId
      )
      const blocked = ['FLUSHALL', 'FLUSHDB', 'CONFIG', 'RESETSTAT', 'DEBUG', 'SHUTDOWN']
      const parts = args.command.trim().split(/\s+/)
      const cmd = (parts[0] || '').toUpperCase()
      if (profile?.readOnly && blocked.some((b) => cmd.includes(b))) {
        return { result: 'AXIOM · REDIS: Command blocked (read-only mode)', type: 'error' }
      }
      try {
        const result = await client.call(...parts)
        const type = Array.isArray(result) ? 'array' : typeof result === 'number' ? 'integer' : 'string'
        return { result, type }
      } catch (err) {
        return {
          result: err instanceof Error ? err.message : String(err),
          type: 'error',
        }
      }
    }
  )

  ipcMain.handle('axiom:redis:profiles:get', async () => {
    const profiles = (store.get('axiom.redis.profiles') as RedisProfile[]) || []
    const activeId = store.get('axiom.redis.activeProfileId') as string | null
    return { profiles, activeProfileId: activeId }
  })

  ipcMain.handle('axiom:redis:profiles:save', async (_, profiles: RedisProfile[]) => {
    store.set('axiom.redis.profiles', profiles)
    return { success: true }
  })

  ipcMain.handle('axiom:redis:profiles:setActive', async (_, profileId: string | null) => {
    store.set('axiom.redis.activeProfileId', profileId)
    return { success: true }
  })
}
