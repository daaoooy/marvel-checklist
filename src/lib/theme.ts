export type ThemePreference = 'system' | 'light' | 'dark'

const THEME_STORAGE_KEY = 'mcu-watch-list:theme'

export function getStoredTheme(): ThemePreference {
  const stored = localStorage.getItem(THEME_STORAGE_KEY)
  return stored === 'light' || stored === 'dark' ? stored : 'system'
}

export function applyTheme(theme: ThemePreference) {
  if (theme === 'system') {
    delete document.documentElement.dataset.theme
    localStorage.removeItem(THEME_STORAGE_KEY)
  } else {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }
}
