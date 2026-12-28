import { createStore } from 'zustand'
import { removeValue, restoreRules, writeValue } from '@/engines/css/source'
import { change, redo, settle, startHistory, undo, type History } from '@/engines/history/history'
import type { Measurement } from '@/engines/preview/messages'

export type Source = { html: string; css: string }

/** Characters of HTML or CSS an experiment may hold. More would make the preview slow. */
export const MAX_SOURCE = 200_000

type State = {
  /** What Reset goes back to. */
  initial: Source
  history: History<Source>
  /** Address of the element picked in the preview, or null for the one being changed. */
  selected: string | null
  /** Selector of the rule that the controls change. In a component it follows the selected element. */
  target: string
  /** The rule that was chosen for the selected element, when there are several. */
  wanted: string | null
  /** Address of the element whose name the pointer is on. */
  hovered: string | null
  measurement: Measurement | undefined
  /** What was on screen for that measurement. It is older than the history until the preview answers. */
  measured: Source | undefined
  edit: (next: Partial<Source>, key?: string) => void
  /** Writes one declaration, or removes it when the value is null. */
  setValue: (property: string, value: string | null, key?: string) => void
  pick: (path: string | null) => void
  choose: (selector: string) => void
  /** Gives the rule that the controls change its first text again. */
  resetTarget: () => void
  settle: () => void
  undo: () => void
  redo: () => void
  reset: () => void
  /** Replaces everything, without a step to undo. For opening saved work. */
  open: (source: Source) => void
}

/** One store for each experiment on the page, so that two can stand side by side later. */
export function createExperiment(initial: Source, target: string) {
  return createStore<State>()((set, get) => {
    const update = (next: (history: History<Source>) => History<Source>) =>
      set(({ history }) => ({ history: next(history) }))
    const edit = (next: Partial<Source>, key?: string) =>
      update((history) => {
        const { html, css } = { ...history.present, ...next }
        if (html === history.present.html && css === history.present.css) return history
        if (html.length > MAX_SOURCE || css.length > MAX_SOURCE) return history
        return change(history, { html, css }, key)
      })
    return {
      initial,
      history: startHistory(initial),
      selected: null,
      target,
      wanted: null,
      hovered: null,
      measurement: undefined,
      measured: undefined,
      edit,
      setValue: (property, value, key) =>
        set(({ history, target }) => {
          const { css } = history.present
          const next =
            value === null
              ? removeValue(css, target, property)
              : writeValue(css, target, property, value)
          if (next === undefined || next === css) return {}
          return { history: change(history, { ...history.present, css: next }, key) }
        }),
      pick: (path) => set({ selected: path, wanted: null }),
      choose: (selector) => set({ target: selector, wanted: selector }),
      resetTarget: () => {
        const { history, target } = get()
        const css = restoreRules(history.present.css, initial.css, target)
        if (css !== undefined) edit({ css })
      },
      settle: () => update(settle),
      undo: () => update(undo),
      redo: () => update(redo),
      reset: () => edit(initial),
      open: (source) => set({ history: startHistory(source) }),
    }
  })
}

export type ExperimentStore = ReturnType<typeof createExperiment>
