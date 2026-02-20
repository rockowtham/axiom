import { app, BrowserWindow, ipcMain, session } from 'electron'
import path from 'path'
import fs from 'fs'
import { registerFileSystemHandlers } from './ipc/fileSystem'
import { registerRagIndexHandlers } from './ipc/ragIndex'
import { registerOllamaHandlers } from './ipc/ollama'
import { registerPythonBridgeHandlers } from './ipc/pythonBridge'
import { registerRedisHandlers } from './ipc/redisClient'

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

function createWindow(): void {
  const iconPath = path.join(__dirname, '../assets/axiom-icon-512.png')
  const opts: Record<string, unknown> = {
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    title: 'AXIOM — RAG DOCUMENTS',
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0D1117',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  }
  if (fs.existsSync(iconPath)) {
    opts.icon = iconPath
  }
  const win = new BrowserWindow(opts)

  if (isDev) {
    win.loadURL('http://localhost:5173')
    win.webContents.openDevTools({ mode: 'detach' })
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  ipcMain.on('set-title', (_, title: string) => {
    win.setTitle(`AXIOM — ${title}`)
  })
  ipcMain.on('window:minimize', () => win.minimize())
  ipcMain.on('window:maximize', () => (win.isMaximized() ? win.unmaximize() : win.maximize()))
  ipcMain.on('window:close', () => win.close())
}

function registerIpcHandlers(): void {
  registerFileSystemHandlers()
  registerRagIndexHandlers()
  registerOllamaHandlers()
  registerPythonBridgeHandlers()
  registerRedisHandlers()
}

app.whenReady().then(() => {
  registerIpcHandlers()

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const scriptSrc = isDev
      ? "'self' 'unsafe-eval' 'unsafe-inline' blob: https://cdn.jsdelivr.net"
      : "'self' 'unsafe-eval' blob:"
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          `default-src 'self'; script-src ${scriptSrc}; worker-src 'self' blob: https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self' https://cdn.jsdelivr.net;`,
        ],
      },
    })
  })
  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
