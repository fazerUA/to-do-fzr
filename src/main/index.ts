import { app, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { resolvePreloadPath } from './resolvePreloadPath'

const isDev = !app.isPackaged
const preloadPath = resolvePreloadPath(join(__dirname, '../preload'))

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 360,
    height: 600,
    minWidth: 300,
    minHeight: 520,
    show: false,
    frame: false,
    transparent: true,
    thickFrame: false,
    hasShadow: true,
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: false,
    autoHideMenuBar: true,
    backgroundColor: '#00000000',
    ...(process.platform === 'win32' ? { roundedCorners: false } : {}),
    webPreferences: {
      preload: preloadPath,
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.setTitle('')
  mainWindow.removeMenu()

  mainWindow.on('page-title-updated', (event) => {
    event.preventDefault()
    mainWindow.setTitle('')
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.setTitle('')
    mainWindow.show()
  })

  if (isDev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.sticky-todo.app')
  }

  ipcMain.on('window:minimize', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.minimize()
  })

  ipcMain.on('window:close', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.close()
  })

  ipcMain.on('window:resize', (event, size: { width: number; height: number }) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    if (!window || !size) return

    const width = Math.round(size.width)
    const height = Math.round(size.height)

    if (width <= 0 || height <= 0) return

    const bounds = window.getBounds()
    window.setBounds({ ...bounds, width, height }, false)
  })

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
