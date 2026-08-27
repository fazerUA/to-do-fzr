import type { ElectronAPI } from '../../../preload/index'

export function getElectronAPI(): ElectronAPI {
  const api = window.electronAPI

  if (!api) {
    throw new Error(
      'Electron API недоступен. Запустите приложение через npm run dev и используйте окно Electron, а не браузер.'
    )
  }

  return api
}

export function hasElectronAPI(): boolean {
  return Boolean(window.electronAPI)
}
