'use client'

import { lazy, Suspense, useMemo, useState } from 'react'
import type { Trigger } from '@/engines/preview/messages'
import { holdHover, writtenHover } from '@/engines/css/hover'
import { named, simulate } from '@/engines/css/queries'
import { StudioWorkspace, type StudioProps } from '@/features/studio/studio-workspace'
import type { Stage } from '@/features/workspace/context'
import { MotionContext } from './playing'

// They read and change CSS, which no first paint needs.
const Timeline = lazy(() => import('./timeline').then((file) => ({ default: file.Timeline })))
const MotionPanel = lazy(() =>
  import('./motion-panel').then((file) => ({ default: file.MotionPanel })),
)

type Props = Omit<StudioProps, 'universe'> & { starts: Trigger }

const more = { label: 'All movements', path: '/studios/motion' }

/** The Studio around a page whose movements stand still until somebody plays or moves them. */
export function MotionWorkspace({ starts, ...studio }: Props) {
  const about = studio.data.experiment.property
  const [less, setLess] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [loop, setLoop] = useState(false)
  const [chosen, setChosen] = useState<string>()
  const stage = useMemo<Stage>(
    () => ({
      motion: starts,
      // Nothing plays without being asked to on a device that asks for less motion. So the preview can
      // show the full movement there as well, and the other version to everybody.
      change: ({ html, css }) => ({
        base: '',
        html,
        css: holdHover(simulate(css, { motion: less ? 'reduce' : 'no-preference' })),
      }),
      select: holdHover,
      read: (measurement) =>
        JSON.parse(writtenHover(named(JSON.stringify(measurement)))) as typeof measurement,
    }),
    [starts, less],
  )
  const playing = useMemo(
    () => ({ about, speed, setSpeed, loop, setLoop, less, setLess, chosen, setChosen }),
    [about, speed, loop, less, chosen],
  )
  return (
    <MotionContext value={playing}>
      <StudioWorkspace
        {...studio}
        universe={{
          more,
          stage,
          dock: (
            <section aria-label="Timeline" className="panel min-h-48 rounded-panel px-4 py-2">
              <Suspense>
                <Timeline />
              </Suspense>
            </section>
          ),
          panel: (
            <Suspense>
              <MotionPanel />
            </Suspense>
          ),
        }}
      />
    </MotionContext>
  )
}
