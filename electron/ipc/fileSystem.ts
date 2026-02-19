import { ipcMain } from 'electron'
import fs from 'fs/promises'

export function registerFileSystemHandlers(): void {
  ipcMain.handle('fs:read', async (_, filePath: string) => {
    const content = await fs.readFile(filePath, 'utf-8')
    return content
  })

  ipcMain.handle('fs:write', async (_, filePath: string, content: string) => {
    await fs.writeFile(filePath, content, 'utf-8')
  })

  ipcMain.handle('fs:readDir', async (_, dirPath: string) => {
    const entries = await fs.readdir(dirPath, { withFileTypes: true })
    return entries.map((e) => ({ name: e.name, isDir: e.isDirectory() }))
  })

  ipcMain.handle('fs:exists', async (_, filePath: string) => {
    try {
      await fs.access(filePath)
      return true
    } catch {
      return false
    }
  })
}
