'use client'

import { lazy, Suspense, useMemo, useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { StudioWorkspace, type StudioProps } from '@/features/studio/studio-workspace'
import { HistoryButtons } from '@/features/workspace/history-buttons'
import { FOLDED } from '@/features/workspace/preview'
import { Around, LIMITS, SizeBar, SizeContext, useSize, type Size } from './size'
import type { World } from './stress-panel'

// They bring the code that reads and changes CSS and HTML, which no first paint needs.
const Breakpoints = lazy(() =>
  import('./breakpoints').then((file) => ({ default: file.Breakpoints })),
)
const StressPanel = lazy(() =>
  import('./stress-panel').then((file) => ({ default: file.StressPanel })),
)

type Props = Omit<StudioProps, 'universe'> & { start: Size }

/** The Studio around a page of any size, filled with any content. */
export function ResponsiveWorkspace({ start, ...studio }: Props) {
  const [size, setSize] = useState(start)
  const [scale, setScale] = useState(1)
  const [world, setWorld] = useState<World>()
  const stage = useMemo(
    () => ({ Around, change: world?.change, read: world?.read }),
    [world?.change, world?.read],
  )
  const sized = useMemo(() => ({ size, setSize, scale, setScale }), [size, scale])
  return (
    <SizeContext value={sized}>
      <StudioWorkspace
        {...studio}
        universe={{
          stage,
          bar: (
            <div className={FOLDED}>
              <SizeBar />
            </div>
          ),
          dock: <SizeDock names={world?.names ?? []} />,
          panel: (
            <Suspense>
              <StressPanel world={world} setWorld={setWorld} />
            </Suspense>
          ),
        }}
      />
    </SizeContext>
  )
}

function SizeDock({ names }: { names: string[] }) {
  const { size, setSize } = useSize()
  return (
    <section aria-label="Size and queries" className="panel rounded-panel px-4 py-2">
      <div className="flex flex-wrap items-center gap-x-4">
        <h2 className="font-sans font-semibold">Size and queries</h2>
        <HistoryButtons />
      </div>
      <p role="status" className="empty:hidden">
        {names.length > 0 && `The preview is changed. ${names.join('. ')}.`}
      </p>
      <div className="grid gap-x-8 pb-2 lg:grid-cols-2">
        <Slider
          label="Page width"
          unit="px"
          value={size.width}
          min={LIMITS.least}
          max={LIMITS.width}
          onChange={(width) => setSize({ ...size, width })}
        />
        <Slider
          label="Page height"
          unit="px"
          value={size.height}
          min={LIMITS.least}
          max={LIMITS.height}
          onChange={(height) => setSize({ ...size, height })}
        />
      </div>
      <Suspense>
        <Breakpoints />
      </Suspense>
    </section>
  )
}
