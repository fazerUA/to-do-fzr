import { useCallback, useEffect, useRef, useState } from 'react'
import type { Task } from '../../../shared/types/task'
import { ensureOverdueRollover, subscribeTasksByDate } from '../lib/tasks'

interface UseTasksByDateResult {
  tasks: Task[]
  loading: boolean
  error: string | null
  reload: () => void
}

function toErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.includes('permission')) {
    return 'Нет доступа к Firestore. Проверьте правила безопасности коллекции tasks.'
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Не удалось загрузить задачи'
}

export function useTasksByDate(date: string): UseTasksByDateResult {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)
  const requestIdRef = useRef(0)

  useEffect(() => {
    void ensureOverdueRollover().catch(() => {
      // Rollover is best-effort; the date subscription still loads tasks.
    })
  }, [])

  useEffect(() => {
    const requestId = ++requestIdRef.current

    setLoading(true)
    setError(null)
    setTasks([])

    const unsubscribe = subscribeTasksByDate(
      date,
      (nextTasks) => {
        if (requestId !== requestIdRef.current) return
        setTasks(nextTasks)
        setError(null)
        setLoading(false)
      },
      (loadError) => {
        if (requestId !== requestIdRef.current) return
        setError(toErrorMessage(loadError))
        setTasks([])
        setLoading(false)
      }
    )

    return () => {
      unsubscribe()
    }
  }, [date, reloadToken])

  const reload = useCallback(() => {
    setReloadToken((value) => value + 1)
  }, [])

  return { tasks, loading, error, reload }
}
