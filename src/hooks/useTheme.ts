import { useSyncExternalStore, useCallback } from 'react'
import {
  type ThemeId,
  getStoredTheme,
  setStoredTheme,
  applyTheme,
} from '@/store/themeStore'

function subscribe(cb: () => void) {
  window.addEventListener('storage', cb)
  return () => window.removeEventListener('storage', cb)
}

function getSnapshot(): ThemeId {
  return getStoredTheme()
}

export function useTheme(): [ThemeId, (theme: ThemeId) => void] {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const setTheme = useCallback((next: ThemeId) => {
    setStoredTheme(next)
    applyTheme(next)
    window.dispatchEvent(new Event('storage'))
  }, [])

  return [theme, setTheme]
}

export function cycleTheme(current: ThemeId): ThemeId {
  if (current === 'dark') return 'light'
  if (current === 'light') return 'midnight'
  return 'dark'
}
