import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import fs from 'fs'
import { registerFileSystemHandlers } from './ipc/fileSystem'
import { registerRagIndexHandlers } from './ipc/ragIndex'
import { registerOllamaHandlers } from './ipc/ollama'
import { registerPythonBridgeHandlers } from './ipc/pythonBridge'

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

  registerFileSystemHandlers()
  registerRagIndexHandlers()
  registerOllamaHandlers()
  registerPythonBridgeHandlers()
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
