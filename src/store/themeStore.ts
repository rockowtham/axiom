export type ThemeId = 'dark' | 'light' | 'midnight'

const STORAGE_KEY = 'axiom-theme'

export function getStoredTheme(): ThemeId {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === 'dark' || v === 'light' || v === 'midnight') return v
  } catch {}
  return 'dark'
}

export function setStoredTheme(theme: ThemeId): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {}
}

export function applyTheme(theme: ThemeId): void {
  document.documentElement.classList.remove('theme-dark', 'theme-light', 'theme-midnight')
  document.documentElement.classList.add(`theme-${theme}`)
  document.documentElement.classList.toggle('dark', theme !== 'light')
}
