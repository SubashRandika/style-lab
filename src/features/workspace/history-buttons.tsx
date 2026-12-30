'use client'

import { Code, Redo2, RotateCcw, Undo2 } from 'lucide-react'
import { useStore } from 'zustand'
import { Button } from '@/components/ui/button'
import { IconButton } from '@/components/ui/icon-button'
import { newStep, redoable, undoable, type ExperimentStore } from '@/stores/experiment'
import { setPanel, usePreferences } from '@/stores/preferences'
import { useBench } from './context'

export const isChanged = ({
  history: { present },
  initial,
}: ReturnType<ExperimentStore['getState']>) =>
  present.html !== initial.html || present.css !== initial.css

/** Where the code is shown, so that opening it can bring it into view. */
export const CODE = 'code'

export function HistoryButtons() {
  const { steps } = useBench()
  const code = usePreferences((state) => state.code.open)
  const [first, second = first] = steps as [ExperimentStore, ExperimentStore?]
  // Each reads all of them, and is asked again when either changes.
  const canUndo = () => undoable(steps).length > 0
  const canRedo = () => redoable(steps).length > 0
  const undo = [useStore(first, canUndo), useStore(second, canUndo)].some(Boolean)
  const redo = [useStore(first, canRedo), useStore(second, canRedo)].every(Boolean)
  const changed = [useStore(first, isChanged), useStore(second, isChanged)].some(Boolean)
  return (
    <div className="ml-auto flex shrink-0 items-center">
      <IconButton
        icon={Undo2}
        label="Undo"
        onPress={() => undoable(steps).forEach((one) => one.getState().undo())}
        isDisabled={!undo}
      />
      <IconButton
        icon={Redo2}
        label="Redo"
        onPress={() => redoable(steps).forEach((one) => one.getState().redo())}
        isDisabled={!redo}
      />
      <IconButton
        icon={RotateCcw}
        label="Reset"
        onPress={() => {
          const step = newStep()
          for (const one of steps) one.getState().reset(step)
        }}
        isDisabled={!changed}
      />
      <Button
        variant="quiet"
        onPress={() => {
          setPanel('code', { open: !code })
          // It is the last thing on the page, so it can open below what is in view.
          if (!code)
            requestAnimationFrame(() =>
              document.getElementById(CODE)?.scrollIntoView({ block: 'nearest' }),
            )
        }}
      >
        <Code size={16} aria-hidden />
        {code ? 'Hide code' : 'Show code'}
      </Button>
    </div>
  )
}
