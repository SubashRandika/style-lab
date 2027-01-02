import { createContext, use } from 'react'
import { useStore } from 'zustand'
import type { ComponentType, ReactNode } from 'react'
import type { ExperimentData } from '@/content/experiments/data'
import type { Measurement, Show, Trigger, View } from '@/engines/preview/messages'
import type { ExperimentStore, Source } from '@/stores/experiment'

export type Side = 'a' | 'b'
export type { View }
export type Clicks = 'select' | 'use'
/** What a studio does with the preview itself. */
export type Stage = {
  /** Gives the frame its size, in the Responsive Universe. */
  Around?: ComponentType<{ children: ReactNode }>
  /** In the Motion Studio: every movement is held, and this sets them off. */
  motion?: Trigger
  /** What the preview gets instead. The work itself stays as it is. */
  change?: (source: Source) => Source & { base: string }
  /** The selector of a rule, as `change` writes it. */
  select?: (selector: string) => string
  /** Puts back what `change` replaced in what the preview says about the CSS. */
  read?: (measurement: Measurement) => Measurement
}
type Bench = ExperimentData & {
  /** The experiment that the controls, the code and the measurements are about. */
  store: ExperimentStore
  /** A is the learner's work and is kept. B exists only while comparing. */
  stores: { a: ExperimentStore; b?: ExperimentStore }
  side: Side
  setSide: (side: Side) => void
  /** Where a change goes: the store above, or both sides of a comparison in the Arena. */
  writes: ExperimentStore[]
  /** Those that share one order of steps, so that Undo takes back the last change of any of them. */
  steps: ExperimentStore[]
  /** Only in the Comparison Arena, where there are always two sides. */
  arena?: { names: Record<Side, string>; both: boolean; setBoth: (both: boolean) => void }
  stage?: Stage
  /** In a lesson about how CSS is read: what the preview says about that. */
  language?: Show['language']
  /** Whether the previews draw something about the selected element, and what. */
  xray: boolean
  setXray: (on: boolean) => void
  view: View
  setView: (view: View) => void
  /** The property that the Cascade view is about. */
  focus: string
  setFocus: (property: string) => void
  compare: {
    /** With the CSS for both sides, or without it to start from two copies of the current work. */
    start: (css?: { a: string; b: string }) => void
    stop: () => void
  }
  /**
   * In a component, the element that is selected is the one that changes. Then this says what a
   * click in the preview does.
   */
  clicks?: Clicks
  setClicks: (clicks: Clicks) => void
  /** The place below the preview for the outcome of the property that is open in the panel. */
  slot: HTMLElement | null
  setSlot: (slot: HTMLElement | null) => void
  practice: {
    /** Which start this is, or 0 when no task is running. */
    task: number
    start: (css: string) => void
    stop: () => void
  }
}

export const BenchContext = createContext<Bench | null>(null)

export function useBench() {
  const bench = use(BenchContext)
  if (!bench) throw new Error('useBench needs a BenchContext around it.')
  return bench
}

export const useExperiment = <T>(selector: (state: ReturnType<ExperimentStore['getState']>) => T) =>
  useStore(useBench().store, selector)

/** Selects an element. In a component both sides of a comparison show the same one. */
export function usePick() {
  const { store, stores, clicks } = useBench()
  return (path: string | null, arriving?: boolean) => {
    for (const one of clicks ? [stores.a, stores.b] : [store]) one?.getState().pick(path, arriving)
  }
}

export const useSource = () => useExperiment((state) => state.history.present)
