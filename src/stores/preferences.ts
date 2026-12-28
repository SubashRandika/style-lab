'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { modes, type Mode } from '@/content/modes'
import { PREFERENCES_KEY } from './keys'

export type PanelState = { open: boolean; size: number }

export type Preferences = {
  mode: Mode
  welcomeSeen: boolean
  sidebarOpen: boolean
  inspector: PanelState
  code: PanelState
  /** Whether previews draw the layers of the selected box. */
  xray: boolean
  /** Parts of the X-Ray drawings that are turned off, such as "box:margin". */
  hidden: string[]
  /** Whether lessons ask what a change will do before they show it. */
  predict: boolean
  /** Path of the last lesson opened, or null. */
  lastLesson: string | null
}

export const defaults: Preferences = {
  mode: 'explorer',
  welcomeSeen: false,
  sidebarOpen: true,
  inspector: { open: true, size: 35 },
  code: { open: false, size: 35 },
  xray: false,
  hidden: [],
  predict: true,
  lastLesson: null,
}

const layoutDefaults = {
  sidebarOpen: defaults.sidebarOpen,
  inspector: defaults.inspector,
  code: defaults.code,
  hidden: defaults.hidden,
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

function cleanPanel(value: unknown, fallback: PanelState): PanelState {
  if (!isObject(value)) return fallback
  return {
    open: typeof value.open === 'boolean' ? value.open : fallback.open,
    size:
      typeof value.size === 'number' && value.size >= 20 && value.size <= 60
        ? value.size
        : fallback.size,
  }
}

/** Saved data can be old, edited or damaged. Keep what is valid and use defaults for the rest. */
export function cleanPreferences(saved: unknown): Preferences {
  if (!isObject(saved)) return defaults
  const bool = (key: 'welcomeSeen' | 'sidebarOpen' | 'xray') =>
    typeof saved[key] === 'boolean' ? saved[key] : defaults[key]
  const mode = modes.find(({ value }) => value === saved.mode)?.value ?? defaults.mode
  return {
    mode,
    welcomeSeen: bool('welcomeSeen'),
    sidebarOpen: bool('sidebarOpen'),
    inspector: cleanPanel(saved.inspector, defaults.inspector),
    code: cleanPanel(saved.code, defaults.code),
    xray: bool('xray'),
    hidden: Array.isArray(saved.hidden)
      ? saved.hidden
          .filter((one) => typeof one === 'string' && /^[a-z]+:[a-z]+$/.test(one))
          .slice(0, 50)
      : [],
    predict: typeof saved.predict === 'boolean' ? saved.predict : mode === 'explorer',
    lastLesson:
      typeof saved.lastLesson === 'string' && saved.lastLesson.startsWith('/learn/')
        ? saved.lastLesson
        : null,
  }
}

export const usePreferences = create<Preferences>()(
  persist(() => defaults, {
    name: PREFERENCES_KEY,
    version: 1,
    // merge cleans every version, so old data needs no separate steps yet.
    migrate: (saved) => saved as Preferences,
    merge: (saved) => cleanPreferences(saved),
  }),
)

const set = usePreferences.setState

/** Explorer hides the code and asks for predictions; the other modes do the opposite. */
export const setMode = (mode: Mode) =>
  set((state) => ({
    mode,
    code: { ...state.code, open: mode !== 'explorer' },
    predict: mode === 'explorer',
  }))

export const setPanel = (panel: 'inspector' | 'code', change: Partial<PanelState>) =>
  set((state) => ({ [panel]: { ...state[panel], ...change } }))

export const setXray = (xray: boolean) => set({ xray })

/** Shows or hides one part of a drawing. */
export const setPart = (part: string, on: boolean) =>
  set(({ hidden }) => {
    const others = hidden.filter((one) => one !== part)
    return { hidden: on ? others : [...others, part] }
  })

export const setPredict = (predict: boolean) => set({ predict })

export const resetLayout = () => set(layoutDefaults)

export function clearPreferences() {
  set(defaults)
  usePreferences.persist.clearStorage()
}

// The head script applies this before the first paint; this keeps it in step afterwards.
if (typeof document !== 'undefined') {
  usePreferences.subscribe(({ sidebarOpen }) => {
    document.documentElement.dataset.sidebar = sidebarOpen ? 'open' : 'closed'
  })
}
