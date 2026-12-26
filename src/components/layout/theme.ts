'use client'

import { useSyncExternalStore } from 'react'
import { THEME_KEY } from '@/stores/keys'

export type Theme = 'system' | 'light' | 'dark'

const listeners = new Set<() => void>()

function read(): Theme {
  const theme = document.documentElement.dataset.theme
  return theme === 'light' || theme === 'dark' ? theme : 'system'
}

export function setTheme(theme: Theme) {
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
  try {
    if (theme === 'system') localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Storage can be blocked. The theme still applies until the page is closed.
  }
  listeners.forEach((notify) => notify())
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    read,
    () => 'system',
  )
}

/** Switches between light and dark, starting from whichever is showing now. */
export function toggleTheme() {
  const current = read()
  const dark =
    current === 'dark' ||
    (current === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  setTheme(dark ? 'light' : 'dark')
}
