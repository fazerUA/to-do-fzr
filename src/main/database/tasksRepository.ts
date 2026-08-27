import type { CreateRecurringTaskInput, CreateTaskInput, Task } from '../../shared/types/task'
import { isValidDateString } from '../../shared/types/task'
import { getRecurringDatesInMonth, getTodayKey, isSameOrAfterDateKey } from '../../shared/utils/date'
import { getDb } from './db'
function assertValidInput(input: CreateTaskInput): CreateTaskInput {
  const text = input.text.trim()

  if (!text) {
    throw new Error('Task text is required')
  }

  if (!isValidDateString(input.date)) {
    throw new Error('Date must be in YYYY-MM-DD format')
  }

  return { text, date: input.date }
}

function nextTaskId(tasks: Task[]): number {
  return tasks.reduce((maxId, task) => Math.max(maxId, task.id), 0) + 1
}

function normalizeTask(task: Task): Task {
  const originalDate = task.original_date ?? task.date

  return {
    ...task,
    original_date: originalDate
  }
}

/** Move incomplete tasks from past days to the target date. */
export async function rolloverOverdueTasks(targetDate: string): Promise<number> {
  if (!isValidDateString(targetDate)) {
    throw new Error('Date must be in YYYY-MM-DD format')
  }

  const db = getDb()
  await db.read()

  let movedCount = 0

  for (const task of db.data.tasks) {
    const normalized = normalizeTask(task)

    task.original_date = normalized.original_date

    if (task.date < targetDate) {
      task.date = targetDate
      movedCount += 1
    }
  }

  if (movedCount > 0) {
    await db.write()
  }

  return movedCount
}

export async function getTasksByDate(date: string): Promise<Task[]> {
  if (!isValidDateString(date)) {
    throw new Error('Date must be in YYYY-MM-DD format')
  }

  const todayKey = getTodayKey()

  if (isSameOrAfterDateKey(date, todayKey)) {
    await rolloverOverdueTasks(todayKey)
  }

  const db = getDb()
  await db.read()

  return db.data.tasks
    .map(normalizeTask)
    .filter((task) => task.date === date)
    .sort(
      (left, right) =>
        left.original_date.localeCompare(right.original_date) ||
        left.created_at.localeCompare(right.created_at) ||
        left.id - right.id
    )
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const { text, date } = assertValidInput(input)
  const db = getDb()

  await db.read()

  const task: Task = {
    id: nextTaskId(db.data.tasks),
    text,
    date,
    original_date: date,
    is_recurring: false,
    created_at: new Date().toISOString()
  }

  db.data.tasks.push(task)
  await db.write()

  return task
}

export async function createRecurringTasks(input: CreateRecurringTaskInput): Promise<Task[]> {
  const { text, date } = assertValidInput(input)
  const targetDates = getRecurringDatesInMonth(date)

  if (targetDates.length === 0) {
    throw new Error('Could not build recurring dates for this month')
  }

  const db = getDb()
  await db.read()

  const createdTasks: Task[] = []
  const now = new Date().toISOString()

  for (const taskDate of targetDates) {
    const task: Task = {
      id: nextTaskId(db.data.tasks),
      text,
      date: taskDate,
      original_date: taskDate,
      is_recurring: true,
      created_at: now
    }

    db.data.tasks.push(task)
    createdTasks.push(task)
  }

  await db.write()

  return createdTasks
}

export async function deleteTask(id: number): Promise<boolean> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('Invalid task id')
  }

  const db = getDb()
  await db.read()

  const taskIndex = db.data.tasks.findIndex((task) => task.id === id)
  if (taskIndex === -1) return false

  db.data.tasks.splice(taskIndex, 1)
  await db.write()

  return true
}

export async function getTaskCount(): Promise<number> {
  const db = getDb()
  await db.read()
  return db.data.tasks.length
}
