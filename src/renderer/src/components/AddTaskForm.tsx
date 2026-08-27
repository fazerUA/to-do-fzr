import { FormEvent, useEffect, useMemo, useState } from 'react'
import { isValidDateString } from '../../../shared/types/task'
import { getElectronAPI } from '../lib/electron-api'
import { getRecurringDatesInMonth, parseDateKey } from '../utils/date'

interface AddTaskFormProps {
  selectedDate: string
  onTaskCreated: (date: string) => Promise<void>
  onOpenChange?: (isOpen: boolean) => void
}

function AddTaskForm({
  selectedDate,
  onTaskCreated,
  onOpenChange
}: AddTaskFormProps): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(false)
  const [text, setText] = useState('')
  const [date, setDate] = useState(selectedDate)
  const [isRecurring, setIsRecurring] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const recurringCount = useMemo(() => {
    if (!isValidDateString(date)) return 0
    return getRecurringDatesInMonth(date).length
  }, [date])

  const recurringHint = useMemo(() => {
    if (!isValidDateString(date) || recurringCount === 0) return ''

    const fromLabel = parseDateKey(date).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short'
    })

    return `Будет создано ${recurringCount} задач — с ${fromLabel} до конца месяца`
  }, [date, recurringCount])

  useEffect(() => {
    if (isOpen) {
      setDate(selectedDate)
    }
  }, [selectedDate, isOpen])

  useEffect(() => {
    onOpenChange?.(isOpen)
  }, [isOpen, onOpenChange])

  const resetForm = (): void => {
    setText('')
    setDate(selectedDate)
    setIsRecurring(false)
    setError(null)
    setSubmitting(false)
  }

  const handleOpen = (): void => {
    setIsOpen(true)
    setDate(selectedDate)
    setError(null)
  }

  const handleCancel = (): void => {
    setIsOpen(false)
    resetForm()
  }

  const validate = (): string | null => {
    if (!text.trim()) {
      return 'Введите текст задачи'
    }

    if (!date.trim()) {
      return 'Укажите дату'
    }

    if (!isValidDateString(date)) {
      return 'Дата должна быть в формате ГГГГ-ММ-ДД'
    }

    if (isRecurring && recurringCount === 0) {
      return 'Не удалось определить дни месяца'
    }

    return null
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      if (isRecurring) {
        await getElectronAPI().createRecurringTasks({
          text: text.trim(),
          date
        })
      } else {
        const created = await getElectronAPI().createTask({
          text: text.trim(),
          date
        })
        await onTaskCreated(created.date)
        setIsOpen(false)
        resetForm()
        return
      }

      await onTaskCreated(date)
      setIsOpen(false)
      resetForm()
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : 'Не удалось сохранить задачу'
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  if (!isOpen) {
    return (
      <button type="button" onClick={handleOpen} className="add-task-btn w-full">
        + Добавить задачу
      </button>
    )
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="add-task-form">
      <label className="add-task-form__label">
        Задача
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Например: купить молоко"
          className="add-task-form__input"
          autoFocus
          disabled={submitting}
          maxLength={280}
        />
      </label>

      <label className="add-task-form__label">
        Дата
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="add-task-form__input add-task-form__input--date"
          required
          disabled={submitting}
        />
      </label>

      <label className="add-task-form__checkbox">
        <input
          type="checkbox"
          checked={isRecurring}
          onChange={(event) => setIsRecurring(event.target.checked)}
          disabled={submitting}
        />
        <span>Повторяющаяся</span>
      </label>

      {isRecurring && recurringHint && (
        <p className="add-task-form__hint">{recurringHint}</p>
      )}

      {error && (
        <p className="add-task-form__error" role="alert">
          {error}
        </p>
      )}

      <div className="add-task-form__actions">
        <button type="submit" disabled={submitting} className="add-task-form__submit">
          {submitting ? 'Сохранение…' : isRecurring ? `Создать ${recurringCount}` : 'Сохранить'}
        </button>
        <button
          type="button"
          onClick={handleCancel}
          disabled={submitting}
          className="add-task-form__cancel"
        >
          Отмена
        </button>
      </div>
    </form>
  )
}

export default AddTaskForm
