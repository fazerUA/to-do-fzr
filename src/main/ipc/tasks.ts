import { ipcMain } from 'electron'
import { getDatabasePath } from '../database/db'
import * as tasksRepository from '../database/tasksRepository'
import type { CreateRecurringTaskInput, CreateTaskInput } from '../../shared/types/task'

export function registerTasksIpc(): void {
  ipcMain.handle('tasks:getByDate', (_event, date: string) => {
    return tasksRepository.getTasksByDate(date)
  })

  ipcMain.handle('tasks:create', (_event, input: CreateTaskInput) => {
    return tasksRepository.createTask(input)
  })

  ipcMain.handle('tasks:createRecurring', (_event, input: CreateRecurringTaskInput) => {
    return tasksRepository.createRecurringTasks(input)
  })

  ipcMain.handle('tasks:delete', (_event, id: number) => {
    return tasksRepository.deleteTask(id)
  })

  ipcMain.handle('tasks:getDbPath', () => {
    return getDatabasePath()
  })
}
