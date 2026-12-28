import { useMemo } from 'react'
import { useStore } from 'zustand'
import { differingBoxes } from '@/engines/compare/boxes'
import { useBench } from '@/features/workspace/context'

/** What the two previews measured, and which boxes differ. Undefined until both have answered. */
export function useDiffering() {
  const { stores } = useBench()
  const a = useStore(stores.a, (state) => state.measurement)
  const b = useStore(stores.b!, (state) => state.measurement)
  return useMemo(() => (a && b ? { a, b, boxes: differingBoxes(a, b) } : undefined), [a, b])
}

/** Numbering more than this would hide the page. */
export const MOST = 9
