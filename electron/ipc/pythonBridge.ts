import { ipcMain } from 'electron'
import { spawn } from 'child_process'
import path from 'path'

let runningTicker: string | null = null

export function registerPythonBridgeHandlers(): void {
  ipcMain.handle('priceiq:run', async (_, ticker: string, timeframe: string) => {
    if (runningTicker) {
      return { ok: false, error: 'Analysis already running' }
    }
    const pythonDir = path.join(__dirname, '../../python')
    const orchestrator = path.join(pythonDir, 'priceiq', 'orchestrator.py')
    return new Promise((resolve) => {
      runningTicker = ticker
      const proc = spawn('python3', [orchestrator, ticker, timeframe], {
        cwd: pythonDir,
        env: { ...process.env, PYTHONUNBUFFERED: '1' },
      })
      proc.on('close', (code) => {
        runningTicker = null
        resolve({ ok: code === 0 })
      })
      proc.on('error', (err) => {
        runningTicker = null
        resolve({ ok: false, error: err.message })
      })
    })
  })

  ipcMain.handle('priceiq:status', async () => {
    return { running: !!runningTicker, ticker: runningTicker || undefined }
  })

  ipcMain.handle('priceiq:getResult', async (_, ticker: string) => {
    try {
      const res = await fetch(`http://127.0.0.1:5174/result/${ticker}`)
      if (!res.ok) return null
      return res.json()
    } catch {
      return null
    }
  })
}
