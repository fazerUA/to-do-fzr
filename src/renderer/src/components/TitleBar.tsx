import { getElectronAPI } from '../lib/electron-api'

function TitleBar(): React.JSX.Element {
  const handleMinimize = (event: React.MouseEvent<HTMLButtonElement>): void => {
    event.currentTarget.blur()
    getElectronAPI().minimizeWindow()
  }

  const handleClose = (event: React.MouseEvent<HTMLButtonElement>): void => {
    event.currentTarget.blur()
    getElectronAPI().closeWindow()
  }

  return (
    <div
      className="title-bar flex h-9 items-center justify-end gap-1 px-2"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      <button
        type="button"
        aria-label="Свернуть"
        onClick={handleMinimize}
        className="title-bar-btn flex h-6 w-6 items-center justify-center rounded text-lg leading-none text-stone-600 transition hover:bg-black/10"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        −
      </button>
      <button
        type="button"
        aria-label="Закрыть"
        onClick={handleClose}
        className="title-bar-btn title-bar-btn--close flex h-6 w-6 items-center justify-center rounded text-lg leading-none text-stone-600 transition hover:bg-red-500/20 hover:text-red-700"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        ×
      </button>
    </div>
  )
}

export default TitleBar
