import { contextBridge, ipcRenderer } from 'electron'

const api = {
  minimizeWindow: (): void => ipcRenderer.send('window:minimize'),
  closeWindow: (): void => ipcRenderer.send('window:close'),
  resizeWindow: (width: number, height: number): void =>
    ipcRenderer.send('window:resize', { width, height })
}

function exposeElectronAPI(): void {
  if (process.contextIsolated) {
    try {
      contextBridge.exposeInMainWorld('electronAPI', api)
    } catch {
      // Preload hot-reload in dev can attempt to expose the same API twice.
    }
    return
  }

  // Fallback for non-isolated contexts (should not happen in production).
  ;(globalThis as typeof globalThis & { electronAPI: typeof api }).electronAPI = api
}

exposeElectronAPI()

export type ElectronAPI = typeof api
