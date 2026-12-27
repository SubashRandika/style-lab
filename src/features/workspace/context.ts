import { createContext, use } from 'react'
import { useStore } from 'zustand'
import type { ExperimentData } from '@/content/experiments/data'
import type { ExperimentStore } from '@/stores/experiment'

type Bench = ExperimentData & { store: ExperimentStore }

export const BenchContext = createContext<Bench | null>(null)

export function useBench() {
  const bench = use(BenchContext)
  if (!bench) throw new Error('useBench needs a BenchContext around it.')
  return bench
}

export const useExperiment = <T>(selector: (state: ReturnType<ExperimentStore['getState']>) => T) =>
  useStore(useBench().store, selector)

export const useSource = () => useExperiment((state) => state.history.present)
