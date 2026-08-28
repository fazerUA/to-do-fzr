import type { Task } from '../../../shared/types/task'
import TaskItem from './TaskItem'

interface TaskListProps {
  selectedDate: string
  selectedDateLabel: string
  tasks: Task[]
  loading: boolean
  error: string | null
  onRetry: () => void
  onDeleteTask: (id: string) => Promise<void>
}

function TaskList({
  selectedDate,
  selectedDateLabel,
  tasks,
  loading,
  error,
  onRetry,
  onDeleteTask
}: TaskListProps): React.JSX.Element {
  const hasTasks = tasks.length > 0
  const showLoading = loading && !hasTasks

  return (
    <section className="task-panel" aria-label="Список задач" aria-busy={loading}>
      <header className="task-panel__header">
        <div>
          <p className="text-sm uppercase tracking-wide text-stone-500">Задачи на</p>
          <h2 className="text-2xl font-semibold capitalize leading-tight text-stone-800">
            {selectedDateLabel}
          </h2>
          <p className="mt-1 text-sm text-stone-500">{selectedDate}</p>
        </div>
        {hasTasks && (
          <span className="task-panel__count">
            {tasks.length}
          </span>
        )}
      </header>

      <div className="task-panel__body">
        {showLoading && (
          <p className="py-4 text-center text-lg text-stone-500" role="status">
            Загрузка задач…
          </p>
        )}

        {!showLoading && error && (
          <div className="py-3 text-center">
            <p className="text-lg text-red-700/90">{error}</p>
            <button type="button" onClick={onRetry} className="calendar-today-btn mt-2 px-4">
              Повторить
            </button>
          </div>
        )}

        {!error && hasTasks && (
          <ul className="space-y-2" aria-label={`Задачи на ${selectedDate}`}>
            {tasks.map((task) => (
              <TaskItem key={task.id} task={task} onDelete={onDeleteTask} />
            ))}
          </ul>
        )}

        {!loading && !error && !hasTasks && (
          <p className="task-empty-note py-4 text-center text-lg text-stone-500">
            Пока нет задач на этот день
          </p>
        )}
      </div>
    </section>
  )
}

export default TaskList
