import { useMemo, useState } from 'react'
import AddTaskForm from './components/AddTaskForm'
import MiniCalendar from './components/MiniCalendar'
import StickyNote from './components/StickyNote'
import TaskList from './components/TaskList'
import TitleBar from './components/TitleBar'
import { useTasksByDate } from './hooks/useTasksByDate'
import { useWindowAutoHeight } from './hooks/useWindowAutoHeight'
import { deleteTask } from './lib/tasks'
import { formatSelectedDateLabel, getTodayKey, parseDateKey } from './utils/date'

function App(): React.JSX.Element {
  const todayKey = getTodayKey()
  const [selectedDate, setSelectedDate] = useState(todayKey)
  const [viewDate, setViewDate] = useState(() => {
    const today = parseDateKey(todayKey)
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })
  const [isAddFormOpen, setIsAddFormOpen] = useState(false)

  const { tasks, loading, error, reload } = useTasksByDate(selectedDate)

  const shellRef = useWindowAutoHeight([tasks.length, loading, error, selectedDate, isAddFormOpen])

  const selectedDateLabel = useMemo(
    () => formatSelectedDateLabel(selectedDate),
    [selectedDate]
  )

  const handleSelectDate = (dateKey: string): void => {
    const isSameDate = dateKey === selectedDate

    setSelectedDate(dateKey)

    const parsed = parseDateKey(dateKey)
    setViewDate(new Date(parsed.getFullYear(), parsed.getMonth(), 1))

    if (isSameDate) {
      reload()
    }
  }

  const handleTaskCreated = async (taskDate: string): Promise<void> => {
    if (taskDate !== selectedDate) {
      handleSelectDate(taskDate)
    }
  }

  const handleDeleteTask = async (id: string): Promise<void> => {
    await deleteTask(id)
  }

  return (
    <StickyNote ref={shellRef}>
      <TitleBar />

      <div className="flex flex-col px-3 pb-3 pt-0">
        <header className="mb-2 px-1">
          <h1 className="app-title text-[1.65rem] font-bold leading-tight text-stone-800">
            Хули думать - надо делать
          </h1>
        </header>

        <main className="app-main flex flex-col">
          <TaskList
            selectedDate={selectedDate}
            selectedDateLabel={selectedDateLabel}
            tasks={tasks}
            loading={loading}
            error={error}
            onRetry={reload}
            onDeleteTask={handleDeleteTask}
          />

          <div className="app-bottom-panel">
            <AddTaskForm
              selectedDate={selectedDate}
              onTaskCreated={handleTaskCreated}
              onOpenChange={setIsAddFormOpen}
            />
            <div
              className={
                !loading && tasks.length > 0 ? 'app-calendar-wrap--dimmed' : undefined
              }
            >
              <MiniCalendar
                selectedDate={selectedDate}
                onSelectDate={handleSelectDate}
                viewDate={viewDate}
                onViewDateChange={setViewDate}
              />
            </div>
          </div>
        </main>
      </div>
    </StickyNote>
  )
}

export default App
