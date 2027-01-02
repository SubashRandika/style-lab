'use client'

import { lazy, Suspense } from 'react'
import { usePreferences } from '@/stores/preferences'
import { useBench, useExperiment } from './context'

// All of them need the measurements, so their code loads after the first paint.
const Outcome = lazy(() => import('./outcome').then((file) => ({ default: file.Outcome })))
const Picks = lazy(() => import('./picks').then((file) => ({ default: file.Picks })))
const Differences = lazy(() =>
  import('./differences').then((file) => ({ default: file.Differences })),
)

/**
 * What the browser did, directly below the preview. In a component no single property is the main
 * one, so the property that is open in the panel shows its outcome here.
 */
export function Readout({ lessonPair }: { lessonPair: number }) {
  const { stores, clicks, arena, setSlot, language } = useBench()
  const measured = useExperiment((state) => state.measurement !== undefined)
  // Explorer has no controls in the Arena, so nothing would ever be told here.
  const silent = usePreferences(({ mode }) => mode === 'explorer') && arena
  return (
    // Room for two lines from the start, so that the controls below it stay where they are.
    <div
      className={`work-readout panel flex min-h-16 flex-col gap-2 rounded-panel px-4 py-2 ${silent ? 'hidden' : ''}`}
    >
      {clicks ? (
        <>
          <div ref={setSlot} className="peer contents" />
          <p className="hidden text-fg-2 peer-empty:block">
            Open a property to read here what it does to the selected element.
          </p>
        </>
      ) : (
        <Suspense>{measured && (language === 'matches' ? <Picks /> : <Outcome />)}</Suspense>
      )}
      <Suspense>
        {stores.b && !arena && <Differences key={lessonPair} arrive={lessonPair > 0} />}
      </Suspense>
    </div>
  )
}
