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

export function isBeforeDateKey(left: string, right: string): boolean {
  return left < right
}

export function isSameOrAfterDateKey(value: string, target: string): boolean {
  return value >= target
}

/** From anchorDate through the last day of that month (YYYY-MM-DD). */
export function getRecurringDatesInMonth(anchorDate: string): string[] {
  const [year, month, startDay] = anchorDate.split('-').map(Number)
  const lastDay = new Date(year, month, 0).getDate()
  const monthPrefix = anchorDate.slice(0, 7)
  const dates: string[] = []

  for (let day = startDay; day <= lastDay; day += 1) {
    dates.push(`${monthPrefix}-${String(day).padStart(2, '0')}`)
  }

  return dates
}
