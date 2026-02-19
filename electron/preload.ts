import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('axiom', {
  // File system
  readFile: (path: string) => ipcRenderer.invoke('fs:read', path),
  writeFile: (path: string, content: string) => ipcRenderer.invoke('fs:write', path, content),
  readDir: (path: string) => ipcRenderer.invoke('fs:readDir', path),
  exists: (path: string) => ipcRenderer.invoke('fs:exists', path),
  setTitle: (title: string) => ipcRenderer.send('set-title', title),

  // RAG index
  getIndexStatus: () => ipcRenderer.invoke('rag:status'),
  triggerScan: () => ipcRenderer.invoke('rag:scan'),
  searchRag: (query: string) => ipcRenderer.invoke('rag:search', query),

  // Ollama
  ollamaStatus: () => ipcRenderer.invoke('ollama:status'),
  ollamaList: () => ipcRenderer.invoke('ollama:list'),

  // Python bridge (PRICEIQ)
  priceiqRun: (ticker: string, timeframe: string) => ipcRenderer.invoke('priceiq:run', ticker, timeframe),
  priceiqStatus: () => ipcRenderer.invoke('priceiq:status'),
  priceiqGetResult: (ticker: string) => ipcRenderer.invoke('priceiq:getResult', ticker),

  // Window controls (frameless)
  windowMinimize: () => ipcRenderer.send('window:minimize'),
  windowMaximize: () => ipcRenderer.send('window:maximize'),
  windowClose: () => ipcRenderer.send('window:close'),

  // Redis (AXIOM · REDIS)
  redisConnect: (profile: unknown) => ipcRenderer.invoke('axiom:redis:connect', profile),
  redisDisconnect: (profileId: string) => ipcRenderer.invoke('axiom:redis:disconnect', profileId),
  redisPing: (profileId: string) => ipcRenderer.invoke('axiom:redis:ping', profileId),
  redisTest: (profileConfig: unknown) => ipcRenderer.invoke('axiom:redis:test', profileConfig),
  redisScan: (args: unknown) => ipcRenderer.invoke('axiom:redis:scan', args),
  redisScanAll: (args: unknown) => ipcRenderer.invoke('axiom:redis:scanAll', args),
  redisDbSize: (profileId: string) => ipcRenderer.invoke('axiom:redis:dbsize', profileId),
  redisKeyInfo: (args: unknown) => ipcRenderer.invoke('axiom:redis:keyInfo', args),
  redisStringGet: (args: unknown) => ipcRenderer.invoke('axiom:redis:string:get', args),
  redisStringSet: (args: unknown) => ipcRenderer.invoke('axiom:redis:string:set', args),
  redisHashGetAll: (args: unknown) => ipcRenderer.invoke('axiom:redis:hash:getAll', args),
  redisHashSet: (args: unknown) => ipcRenderer.invoke('axiom:redis:hash:set', args),
  redisHashDelete: (args: unknown) => ipcRenderer.invoke('axiom:redis:hash:delete', args),
  redisListGetRange: (args: unknown) => ipcRenderer.invoke('axiom:redis:list:getRange', args),
  redisListSet: (args: unknown) => ipcRenderer.invoke('axiom:redis:list:set', args),
  redisListPush: (args: unknown) => ipcRenderer.invoke('axiom:redis:list:push', args),
  redisListRemove: (args: unknown) => ipcRenderer.invoke('axiom:redis:list:remove', args),
  redisSetMembers: (args: unknown) => ipcRenderer.invoke('axiom:redis:set:members', args),
  redisSetAdd: (args: unknown) => ipcRenderer.invoke('axiom:redis:set:add', args),
  redisSetRemove: (args: unknown) => ipcRenderer.invoke('axiom:redis:set:remove', args),
  redisZsetRange: (args: unknown) => ipcRenderer.invoke('axiom:redis:zset:range', args),
  redisZsetAdd: (args: unknown) => ipcRenderer.invoke('axiom:redis:zset:add', args),
  redisZsetRemove: (args: unknown) => ipcRenderer.invoke('axiom:redis:zset:remove', args),
  redisStreamRead: (args: unknown) => ipcRenderer.invoke('axiom:redis:stream:read', args),
  redisStreamInfo: (args: unknown) => ipcRenderer.invoke('axiom:redis:stream:info', args),
  redisKeyDelete: (args: unknown) => ipcRenderer.invoke('axiom:redis:key:delete', args),
  redisKeyRename: (args: unknown) => ipcRenderer.invoke('axiom:redis:key:rename', args),
  redisKeyExpire: (args: unknown) => ipcRenderer.invoke('axiom:redis:key:expire', args),
  redisKeyPersist: (args: unknown) => ipcRenderer.invoke('axiom:redis:key:persist', args),
  redisServerInfo: (args: unknown) => ipcRenderer.invoke('axiom:redis:server:info', args),
  redisServerSlowlog: (args: unknown) => ipcRenderer.invoke('axiom:redis:server:slowlog', args),
  redisDbSelect: (args: unknown) => ipcRenderer.invoke('axiom:redis:db:select', args),
  redisDbList: (profileId: string) => ipcRenderer.invoke('axiom:redis:db:list', profileId),
  redisCliExecute: (args: unknown) => ipcRenderer.invoke('axiom:redis:cli:execute', args),
  redisProfilesGet: () => ipcRenderer.invoke('axiom:redis:profiles:get'),
  redisProfilesSave: (profiles: unknown) => ipcRenderer.invoke('axiom:redis:profiles:save', profiles),
  redisProfilesSetActive: (profileId: string | null) =>
    ipcRenderer.invoke('axiom:redis:profiles:setActive', profileId),
})

declare global {
  interface Window {
    axiom: {
      readFile: (path: string) => Promise<string>
      writeFile: (path: string, content: string) => Promise<void>
      readDir: (path: string) => Promise<{ name: string; isDir: boolean }[]>
      exists: (path: string) => Promise<boolean>
      setTitle: (title: string) => void
      getIndexStatus: () => Promise<{ total: number; indexed: number }>
      triggerScan: () => Promise<void>
      searchRag: (query: string) => Promise<unknown[]>
      ollamaStatus: () => Promise<boolean>
      ollamaList: () => Promise<string[]>
      priceiqRun: (ticker: string, timeframe: string) => Promise<{ ok: boolean; error?: string }>
      priceiqStatus: () => Promise<{ running: boolean; ticker?: string }>
      priceiqGetResult: (ticker: string) => Promise<unknown>
      windowMinimize: () => void
      windowMaximize: () => void
      windowClose: () => void
    }
  }
}
