export interface Task {
  id: string
  text: string
  /** Current date the task appears on (YYYY-MM-DD) */
  date: string
  completed: boolean
  /** Original scheduled date; unchanged when task is carried over */
  original_date: string
  /** Created as part of a recurring month series */
  is_recurring?: boolean
  created_at: string
}

export interface CreateTaskInput {
  text: string
  /** Date in YYYY-MM-DD format */
  date: string
}

export interface CreateRecurringTaskInput {
  text: string
  /** Any date inside the target month (YYYY-MM-DD) */
  date: string
}

export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function isValidDateString(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false

  const [year, month, day] = value.split('-').map(Number)
  const parsed = new Date(year, month - 1, day)

  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  )
}
