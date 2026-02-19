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
