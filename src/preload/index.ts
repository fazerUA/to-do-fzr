import { contextBridge, ipcRenderer } from 'electron'
import type { CreateRecurringTaskInput, CreateTaskInput, Task } from '../shared/types/task'

const api = {
  minimizeWindow: (): void => ipcRenderer.send('window:minimize'),
  closeWindow: (): void => ipcRenderer.send('window:close'),

  getTasksByDate: (date: string): Promise<Task[]> =>
    ipcRenderer.invoke('tasks:getByDate', date),

  createTask: (input: CreateTaskInput): Promise<Task> =>
    ipcRenderer.invoke('tasks:create', input),

  createRecurringTasks: (input: CreateRecurringTaskInput): Promise<Task[]> =>
    ipcRenderer.invoke('tasks:createRecurring', input),

  deleteTask: (id: number): Promise<boolean> => ipcRenderer.invoke('tasks:delete', id),

  getDatabasePath: (): Promise<string> => ipcRenderer.invoke('tasks:getDbPath'),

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
