import { useState } from 'react'
import type { Task } from '../../../shared/types/task'
import { isCarriedOverTask, parseDateKey } from '../utils/date'

interface TaskItemProps {
  task: Task
  onDelete: (id: number) => Promise<void>
}

const STRIKE_DELAY_MS = 380
const FADE_DELAY_MS = 220

function formatOriginalDateLabel(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short'
  })
}

function TaskItem({ task, onDelete }: TaskItemProps): React.JSX.Element {
  const [isCompleting, setIsCompleting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(false)
  const isCarriedOver = isCarriedOverTask(task)

  const handleComplete = async (): Promise<void> => {
    if (isCompleting || isDeleting) return

    setDeleteError(false)
    setIsCompleting(true)

    await new Promise((resolve) => {
      window.setTimeout(resolve, STRIKE_DELAY_MS)
    })

    setIsDeleting(true)

    await new Promise((resolve) => {
      window.setTimeout(resolve, FADE_DELAY_MS)
    })

    try {
      await onDelete(task.id)
    } catch {
      setIsCompleting(false)
      setIsDeleting(false)
      setDeleteError(true)
    }
  }

  return (
    <li
      className={[
        'task-item',
        isCompleting && 'task-item--completing',
        isDeleting && 'task-item--deleting',
        isCarriedOver && 'task-item--carried-over'
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <input
        type="checkbox"
        checked={isCompleting}
        aria-label={`Выполнить и удалить: ${task.text}`}
        className="task-checkbox-input mt-1 shrink-0"
        disabled={isCompleting}
        onChange={() => void handleComplete()}
      />
      <div className="min-w-0 flex-1">
        <span
          className={[
            'task-item__text text-xl leading-snug text-stone-800',
            isCompleting && 'task-item__text--done'
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {task.text}
        </span>
        {isCarriedOver && (
          <p className="task-item__carry-note">
            перенесена с {formatOriginalDateLabel(task.original_date)}
          </p>
        )}
        {task.is_recurring && !isCarriedOver && (
          <p className="task-item__recurring-note">повторяющаяся</p>
        )}
      </div>
      {deleteError && (
        <span className="task-item__error" role="alert">
          Не удалось удалить
        </span>
      )}
    </li>
  )
}

export default TaskItem
