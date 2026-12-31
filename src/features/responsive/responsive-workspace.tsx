'use client'

import { lazy, Suspense, useMemo, useState } from 'react'
import { StudioWorkspace, type StudioProps } from '@/features/studio/studio-workspace'
import { FOLDED } from '@/features/workspace/preview'
import { Around, SizeBar, SizeContext, type Size } from './size'
import type { World } from './stress-panel'

// They bring the code that reads and changes CSS and HTML, which no first paint needs.
const SizeDock = lazy(() => import('./size-dock').then((file) => ({ default: file.SizeDock })))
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
          more: { label: 'All pages', path: '/studios/responsive' },
          stage,
          bar: (
            <div className={FOLDED}>
              <SizeBar />
            </div>
          ),
          dock: (
            <section
              aria-label="Size and queries"
              className="panel min-h-40 rounded-panel px-4 py-2"
            >
              <Suspense>
                <SizeDock names={world?.names ?? []} />
              </Suspense>
            </section>
          ),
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
