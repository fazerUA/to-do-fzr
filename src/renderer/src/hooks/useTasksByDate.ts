import { useCallback, useEffect, useRef, useState } from 'react'
import type { Task } from '../../../shared/types/task'
import { getElectronAPI } from '../lib/electron-api'

interface UseTasksByDateResult {
  tasks: Task[]
  loading: boolean
  error: string | null
  reload: () => Promise<void>
}

export function useTasksByDate(date: string): UseTasksByDateResult {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const requestIdRef = useRef(0)

  const loadTasks = useCallback(async (targetDate: string) => {
    const requestId = ++requestIdRef.current

    setLoading(true)
    setError(null)
    setTasks([])

    try {
      const result = await getElectronAPI().getTasksByDate(targetDate)

      if (requestId !== requestIdRef.current) {
        return
      }

      setTasks(Array.isArray(result) ? result : [])
    } catch (loadError) {
      if (requestId !== requestIdRef.current) {
        return
      }

      const message =
        loadError instanceof Error ? loadError.message : 'Не удалось загрузить задачи'
      setError(message)
      setTasks([])
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [])

  const reload = useCallback(async () => {
    await loadTasks(date)
  }, [date, loadTasks])

  useEffect(() => {
    void loadTasks(date)
  }, [date, loadTasks])

  return { tasks, loading, error, reload }
}
