import { ipcMain } from 'electron'
import net from 'net'

function checkPort(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket()
    const onError = () => {
      socket.destroy()
      resolve(false)
    }
    socket.setTimeout(500)
    socket.once('error', onError)
    socket.once('timeout', onError)
    socket.connect(port, '127.0.0.1', () => {
      socket.destroy()
      resolve(true)
    })
  })
}

export function registerOllamaHandlers(): void {
  ipcMain.handle('ollama:status', async () => {
    return checkPort(11434)
  })

  ipcMain.handle('ollama:list', async () => {
    try {
      const res = await fetch('http://127.0.0.1:11434/api/tags')
      const data = await res.json()
      return (data.models || []).map((m: { name: string }) => m.name)
    } catch {
      return []
    }
  })
}
