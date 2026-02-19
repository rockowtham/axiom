/**
 * Redis UI state (renderer). Persistence is in main process via electron-store.
 * electron-store keys: axiom.redis.profiles, axiom.redis.activeProfileId, etc.
 */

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

export interface RedisKeyInfo {
  key: string
  type: string
  ttl: number
  size?: number
}

export type ConnectionStatus = 'connected' | 'disconnected' | 'connecting' | 'error'
