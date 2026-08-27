import { RefObject, useEffect, useRef } from 'react'
import { getElectronAPI } from '../lib/electron-api'

const WINDOW_WIDTH = 360
const MIN_WINDOW_HEIGHT = 520
const MAX_WINDOW_HEIGHT = 960
const HEIGHT_PADDING = 12

export function useWindowAutoHeight(deps: unknown[]): RefObject<HTMLDivElement | null> {
  const shellRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const shell = shellRef.current
    if (!shell) return

    const syncHeight = (): void => {
      const contentHeight = Math.ceil(shell.scrollHeight + HEIGHT_PADDING)
      const nextHeight = Math.min(Math.max(contentHeight, MIN_WINDOW_HEIGHT), MAX_WINDOW_HEIGHT)

      getElectronAPI().resizeWindow(WINDOW_WIDTH, nextHeight)
    }

    syncHeight()

    const observer = new ResizeObserver(() => {
      syncHeight()
    })

    observer.observe(shell)

    return () => {
      observer.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return shellRef
}
