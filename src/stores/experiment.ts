import { createStore } from 'zustand'
import { removeValue, restoreRules, writeValue } from '@/engines/css/source'
import { change, redo, settle, startHistory, undo, type History } from '@/engines/history/history'
import type { Connection } from '@/engines/preview/client'
import type { Measurement, Moved } from '@/engines/preview/messages'

export type Source = { html: string; css: string }

/** Characters of HTML or CSS an experiment may hold. More would make the preview slow. */
export const MAX_SOURCE = 200_000

/** When each state was made. A change to both sides of a comparison gives both the same number. */
const steps = new WeakMap<Source, number>()
let latest = 0
export const newStep = () => ++latest
const stepOf = (source: Source | undefined) => (source && steps.get(source)) ?? 0

type State = {
  /** What Reset goes back to. */
  initial: Source
  history: History<Source>
  /** Address of the element picked in the preview, or null for the one being changed. */
  selected: string | null
  /** Whether what can be changed on it is still to be brought into view. */
  arriving: boolean
  /** Selector of the rule that the controls change. In a component it follows the selected element. */
  target: string
  /** The rule that was chosen for the selected element, when there are several. */
  wanted: string | null
  /** Address of the element whose name the pointer is on. */
  hovered: string | null
  measurement: Measurement | undefined
  /** What was on screen for that measurement. It is older than the history until the preview answers. */
  measured: Source | undefined
  /** The file for some of the X-Ray views did not arrive. */
  incomplete: boolean
  /** The preview that shows it, while there is one. */
  frame: Connection | undefined
  /** In the Motion Studio: every movement, and the moment they are at. */
  motion: Moved | undefined
  /** Where somebody scrolled its page to. */
  scrolled: { x: number; y: number } | undefined
  edit: (next: Partial<Source>, key?: string, step?: number) => void
  /** Writes one declaration, or removes it when the value is null. */
  setValue: (property: string, value: string | null, key?: string, step?: number) => void
  /** Its properties come into view, unless somebody is reading elsewhere. */
  pick: (path: string | null, arriving?: boolean) => void
  choose: (selector: string) => void
  /** Gives the rule that the controls change its first text again. */
  resetTarget: (step?: number) => void
  settle: () => void
  undo: () => void
  redo: () => void
  reset: (step?: number) => void
  /** Replaces everything, without a step to undo. For opening saved work. */
  open: (source: Source) => void
}

/** One store for each experiment on the page, so that two can stand side by side later. */
export function createExperiment(initial: Source, target: string) {
  return createStore<State>()((set, get) => {
    const update = (next: (history: History<Source>) => History<Source>) =>
      set(({ history }) => ({ history: next(history) }))
    const stamped = (source: Source, step = newStep()) => {
      steps.set(source, step)
      return source
    }
    const edit = (next: Partial<Source>, key?: string, step?: number) =>
      update((history) => {
        const { html, css } = { ...history.present, ...next }
        if (html === history.present.html && css === history.present.css) return history
        if (html.length > MAX_SOURCE || css.length > MAX_SOURCE) return history
        return change(history, stamped({ html, css }, step), key)
      })
    return {
      initial,
      history: startHistory(initial),
      selected: null,
      arriving: false,
      target,
      wanted: null,
      hovered: null,
      measurement: undefined,
      measured: undefined,
      incomplete: false,
      frame: undefined,
      motion: undefined,
      scrolled: undefined,
      edit,
      setValue: (property, value, key, step) =>
        set(({ history, target }) => {
          const { css } = history.present
          const next =
            value === null
              ? removeValue(css, target, property)
              : writeValue(css, target, property, value)
          if (next === undefined || next === css) return {}
          const present = stamped({ ...history.present, css: next }, step)
          return { history: change(history, present, key) }
        }),
      pick: (path, arriving = true) => set({ selected: path, wanted: null, arriving }),
      choose: (selector) => set({ target: selector, wanted: selector }),
      resetTarget: (step) => {
        const { history, target } = get()
        const css = restoreRules(history.present.css, initial.css, target)
        if (css !== undefined) edit({ css }, undefined, step)
      },
      settle: () => update(settle),
      undo: () => update(undo),
      redo: () => update(redo),
      reset: (step) => edit(initial, undefined, step),
      open: (source) => set({ history: startHistory(source) }),
    }
  })
}

export type ExperimentStore = ReturnType<typeof createExperiment>

/** Those with the last change: one of two that are compared, or both when they changed together. */
export function undoable(stores: ExperimentStore[]) {
  const able = stores.filter((one) => one.getState().history.past.length > 0)
  const step = (one: ExperimentStore) => stepOf(one.getState().history.present)
  const last = Math.max(...able.map(step))
  return able.filter((one) => step(one) === last)
}

/** Those with the change that was undone last. A newer change to the other one ends that. */
export function redoable(stores: ExperimentStore[]) {
  const able = stores.filter((one) => one.getState().history.future.length > 0)
  const step = (one: ExperimentStore) => stepOf(one.getState().history.future[0])
  const first = Math.min(...able.map(step))
  if (stores.some((one) => stepOf(one.getState().history.present) > first)) return []
  return able.filter((one) => step(one) === first)
}
