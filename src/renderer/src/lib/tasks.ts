import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
  type Unsubscribe
} from 'firebase/firestore'
import type { CreateRecurringTaskInput, CreateTaskInput, Task } from '../../../shared/types/task'
import { isValidDateString } from '../../../shared/types/task'
import { getRecurringDatesInMonth, getTodayKey } from '../../../shared/utils/date'
import { db, TASKS_COLLECTION } from '../firebase'

function assertValidInput(input: CreateTaskInput): CreateTaskInput {
  const text = input.text.trim()

  if (!text) {
    throw new Error('Введите текст задачи')
  }

  if (!isValidDateString(input.date)) {
    throw new Error('Дата должна быть в формате ГГГГ-ММ-ДД')
  }

  return { text, date: input.date }
}

function createdAtToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString()
  }

  if (typeof value === 'string') {
    return value
  }

  return ''
}

function mapTaskDoc(snapshot: QueryDocumentSnapshot<DocumentData>): Task {
  const data = snapshot.data()
  const date = typeof data.date === 'string' ? data.date : ''
  const originalDate =
    (typeof data.originalDate === 'string' && data.originalDate) ||
    (typeof data.original_date === 'string' && data.original_date) ||
    date

  return {
    id: snapshot.id,
    text: typeof data.text === 'string' ? data.text : '',
    date,
    completed: Boolean(data.completed),
    original_date: originalDate,
    is_recurring: Boolean(data.isRecurring ?? data.is_recurring),
    created_at: createdAtToIso(data.createdAt)
  }
}

function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort(
    (left, right) =>
      left.original_date.localeCompare(right.original_date) ||
      left.created_at.localeCompare(right.created_at) ||
      left.id.localeCompare(right.id)
  )
}

export function subscribeTasksByDate(
  date: string,
  onNext: (tasks: Task[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  if (!isValidDateString(date)) {
    onError(new Error('Дата должна быть в формате ГГГГ-ММ-ДД'))
    return () => undefined
  }

  const tasksQuery = query(collection(db, TASKS_COLLECTION), where('date', '==', date))

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      const tasks = sortTasks(
        snapshot.docs.map(mapTaskDoc).filter((task) => !task.completed)
      )
      onNext(tasks)
    },
    (error) => {
      onError(error)
    }
  )
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const { text, date } = assertValidInput(input)
  const docRef = await addDoc(collection(db, TASKS_COLLECTION), {
    text,
    date,
    createdAt: serverTimestamp(),
    originalDate: date,
    isRecurring: false
  })

  return {
    id: docRef.id,
    text,
    date,
    completed: false,
    original_date: date,
    is_recurring: false,
    created_at: new Date().toISOString()
  }
}

export async function createRecurringTasks(input: CreateRecurringTaskInput): Promise<Task[]> {
  const { text, date } = assertValidInput(input)
  const targetDates = getRecurringDatesInMonth(date)

  if (targetDates.length === 0) {
    throw new Error('Не удалось определить дни месяца')
  }

  const batch = writeBatch(db)
  const createdAt = new Date().toISOString()
  const createdTasks: Task[] = []
  const tasksRef = collection(db, TASKS_COLLECTION)

  for (const taskDate of targetDates) {
    const docRef = doc(tasksRef)
    batch.set(docRef, {
      text,
      date: taskDate,
      createdAt: serverTimestamp(),
      originalDate: taskDate,
      isRecurring: true
    })

    createdTasks.push({
      id: docRef.id,
      text,
      date: taskDate,
      completed: false,
      original_date: taskDate,
      is_recurring: true,
      created_at: createdAt
    })
  }

  await batch.commit()
  return createdTasks
}

export async function deleteTask(id: string): Promise<void> {
  if (!id) {
    throw new Error('Некорректный идентификатор задачи')
  }

  await deleteDoc(doc(db, TASKS_COLLECTION, id))
}

let rolloverPromise: Promise<void> | null = null

export function ensureOverdueRollover(): Promise<void> {
  if (!rolloverPromise) {
    rolloverPromise = rolloverOverdueTasks().catch((error) => {
      rolloverPromise = null
      throw error
    })
  }

  return rolloverPromise
}

async function rolloverOverdueTasks(): Promise<void> {
  const todayKey = getTodayKey()
  const snapshot = await getDocs(collection(db, TASKS_COLLECTION))
  const overdueDocs = snapshot.docs.filter((docSnap) => {
    const task = mapTaskDoc(docSnap)
    return task.date < todayKey
  })

  if (overdueDocs.length === 0) return

  const batch = writeBatch(db)

  for (const docSnap of overdueDocs) {
    batch.update(docSnap.ref, { date: todayKey })
  }

  await batch.commit()
}
