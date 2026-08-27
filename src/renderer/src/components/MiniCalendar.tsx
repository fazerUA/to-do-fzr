import {
  MONTH_LABELS,
  WEEKDAY_LABELS,
  addMonths,
  getCalendarDays,
  getTodayKey,
  isSameMonth,
  parseDateKey
} from '../utils/date'

interface MiniCalendarProps {
  selectedDate: string
  onSelectDate: (dateKey: string) => void
  viewDate: Date
  onViewDateChange: (date: Date) => void
}

function MiniCalendar({
  selectedDate,
  onSelectDate,
  viewDate,
  onViewDateChange
}: MiniCalendarProps): React.JSX.Element {
  const todayKey = getTodayKey()
  const days = getCalendarDays(viewDate)
  const selectedMonth = parseDateKey(`${selectedDate.slice(0, 7)}-01`)

  const handlePrevMonth = (): void => {
    onViewDateChange(addMonths(viewDate, -1))
  }

  const handleNextMonth = (): void => {
    onViewDateChange(addMonths(viewDate, 1))
  }

  const handleToday = (): void => {
    const today = new Date()
    onViewDateChange(new Date(today.getFullYear(), today.getMonth(), 1))
    onSelectDate(todayKey)
  }

  return (
    <section className="mini-calendar" aria-label="Календарь">
      <div className="mb-1 flex items-center justify-between gap-1">
        <button
          type="button"
          aria-label="Предыдущий месяц"
          onClick={handlePrevMonth}
          className="calendar-nav-btn"
        >
          ‹
        </button>

        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-lg font-semibold leading-none text-stone-800">
            {MONTH_LABELS[viewDate.getMonth()]} {viewDate.getFullYear()}
          </p>
          {!isSameMonth(viewDate, selectedMonth) && (
            <p className="mt-0.5 truncate text-xs text-stone-500">выбран другой месяц</p>
          )}
        </div>

        <button
          type="button"
          aria-label="Следующий месяц"
          onClick={handleNextMonth}
          className="calendar-nav-btn"
        >
          ›
        </button>
      </div>

      <div className="mb-0.5 grid grid-cols-7 gap-0.5">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="text-center text-xs font-semibold uppercase tracking-wide text-stone-500"
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {days.map((day) => {
          const isSelected = day.dateKey === selectedDate
          const isToday = day.dateKey === todayKey

          return (
            <button
              key={day.dateKey}
              type="button"
              aria-label={`${day.day}${isToday ? ', сегодня' : ''}${isSelected ? ', выбрано' : ''}`}
              aria-pressed={isSelected}
              onClick={() => onSelectDate(day.dateKey)}
              className={[
                'calendar-day',
                day.isCurrentMonth ? 'calendar-day--current-month' : 'calendar-day--other-month',
                isSelected && 'calendar-day--selected',
                isToday && 'calendar-day--today'
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {day.day}
            </button>
          )
        })}
      </div>

      <button type="button" onClick={handleToday} className="calendar-today-btn mt-1.5 w-full">
        Сегодня
      </button>
    </section>
  )
}

export default MiniCalendar
