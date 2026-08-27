import { app } from 'electron'
import { JSONFilePreset } from 'lowdb/node'
import { mkdirSync } from 'fs'
import { join } from 'path'
import type { Task } from '../../shared/types/task'

export interface DbSchema {
  tasks: Task[]
}

const defaultData: DbSchema = { tasks: [] }

let db: Awaited<ReturnType<typeof JSONFilePreset<DbSchema>>> | null = null
let dbPath = ''

export async function initDatabase(): Promise<void> {
  if (db) return

  const userDataPath = app.getPath('userData')
  mkdirSync(userDataPath, { recursive: true })

  dbPath = join(userDataPath, 'sticky-todo.json')
  db = await JSONFilePreset<DbSchema>(dbPath, defaultData)
  await db.read()

  db.data ||= structuredClone(defaultData)
  await db.write()
}

export function getDb(): NonNullable<typeof db> {
  if (!db) {
    throw new Error('Database is not initialized')
  }

  return db
}

export function getDatabasePath(): string {
  return dbPath
}

export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.write()
    db = null
  }
}
