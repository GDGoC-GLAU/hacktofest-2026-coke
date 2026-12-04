import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

// index.html sets data-theme before first paint (saved choice, else the OS setting)
const read = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
const listeners = new Set<() => void>()

export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#0f1113' : '#e8eaed')
  try {
    localStorage.setItem('theme', t)
  } catch {
    /* private mode: the choice just won't stick */
  }
  listeners.forEach((l) => l())
}

export function useTheme() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    read,
    () => 'light' as Theme,
  )
}
