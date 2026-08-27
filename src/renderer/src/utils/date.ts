export function toDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getTodayKey(): string {
  return toDateKey(new Date())
}

export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function isCarriedOverTask(task: { date: string; original_date?: string }): boolean {
  const originalDate = task.original_date ?? task.date
  return originalDate < task.date
}

export { getRecurringDatesInMonth } from '../../../shared/utils/date'
export function formatSelectedDateLabel(key: string): string {
  return parseDateKey(key).toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })
}

export const WEEKDAY_LABELS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] as const

export const MONTH_LABELS = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь'
] as const

export interface CalendarDay {
  dateKey: string
  day: number
  isCurrentMonth: boolean
}

export function getCalendarDays(viewDate: Date): CalendarDay[] {
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const lastOfMonth = new Date(year, month + 1, 0)

  let startWeekday = firstOfMonth.getDay() - 1
  if (startWeekday < 0) startWeekday = 6

  const days: CalendarDay[] = []

  for (let index = startWeekday - 1; index >= 0; index -= 1) {
    const date = new Date(year, month, -index)
    days.push({
      dateKey: toDateKey(date),
      day: date.getDate(),
      isCurrentMonth: false
    })
  }

  for (let day = 1; day <= lastOfMonth.getDate(); day += 1) {
    days.push({
      dateKey: toDateKey(new Date(year, month, day)),
      day,
      isCurrentMonth: true
    })
  }

  let trailingDay = 1
  while (days.length % 7 !== 0) {
    const date = new Date(year, month + 1, trailingDay)
    trailingDay += 1
    days.push({
      dateKey: toDateKey(date),
      day: date.getDate(),
      isCurrentMonth: false
    })
  }

  while (days.length < 42) {
    const date = new Date(year, month + 1, trailingDay)
    trailingDay += 1
    days.push({
      dateKey: toDateKey(date),
      day: date.getDate(),
      isCurrentMonth: false
    })
  }

  return days
}

export function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

export function isSameMonth(left: Date, right: Date): boolean {
  return left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth()
}
