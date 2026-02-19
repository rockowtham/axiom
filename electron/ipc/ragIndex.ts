import { ipcMain } from 'electron'

let mockIndexed = 46
let mockTotal = 46

export function registerRagIndexHandlers(): void {
  ipcMain.handle('rag:status', async () => {
    return { total: mockTotal, indexed: mockIndexed }
  })

  ipcMain.handle('rag:scan', async () => {
    mockIndexed = mockTotal
    return
  })

  ipcMain.handle('rag:search', async (_, query: string) => {
    return []
  })
}
