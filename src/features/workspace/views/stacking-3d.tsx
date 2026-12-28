'use client'

import { useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { IconButton } from '@/components/ui/icon-button'
import type { Stacking } from '@/engines/preview/messages'
import { useExperiment } from '../context'

const MOST = 40
const START = { across: -35, down: 15 }
const STEP = 15
const within = (value: number, most: number) => Math.max(-most, Math.min(most, value))

/**
 * An illustration, not a measurement: the boxes have their real places and sizes, and their distance
 * is the order in which they are painted. That is never the z-index, which only counts in a context.
 */
export function Apart({ nodes, own }: Stacking) {
  const width = useExperiment((state) => state.measurement!.width)
  const height = useExperiment((state) => state.measurement!.height)
  const [turn, setTurn] = useState(START)
  const shown = nodes.slice(0, MOST)
  const gap = Math.min(36, 260 / shown.length)
  const change = (across: number, down: number) =>
    setTurn((now) => ({
      across: within(now.across + across, 75),
      down: within(now.down + down, 75),
    }))
  // In percent of the page, so that it fits any panel.
  const x = (size: number) => `${(size / width) * 100}%`
  const y = (size: number) => `${(size / height) * 100}%`
  return (
    <div className="mt-3">
      <div
        role="img"
        aria-label={`Illustration: ${shown.length} layers pulled apart in the order in which they are painted. The list above has the same numbers.`}
        className="overflow-hidden rounded-control border border-line bg-bench px-12 py-14 perspective-[900px]"
      >
        <div
          className="relative mx-auto max-w-full transform-3d motion-safe:transition-transform"
          style={{
            aspectRatio: `${width} / ${height}`,
            maxHeight: '16rem',
            transform: `rotateX(${-turn.down}deg) rotateY(${turn.across}deg)`,
          }}
        >
          {shown.map(({ path, rect, why }, index) => (
            <div
              key={path ?? 'root'}
              className={`absolute border ${why.length > 0 ? 'border-dashed' : 'border-dotted'} ${
                index === own
                  ? 'border-2 border-accent bg-accent/20'
                  : 'border-flex-line bg-surface-1/60'
              }`}
              style={{
                ...(path === null
                  ? { inset: 0 }
                  : {
                      left: x(rect.x),
                      top: y(rect.y),
                      width: x(rect.width),
                      height: y(rect.height),
                    }),
                transform: `translateZ(${(index - (shown.length - 1) / 2) * gap}px)`,
              }}
            >
              <span className="absolute left-0 top-0 bg-surface-1 px-1 font-mono text-label leading-4">
                {index + 1}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div role="group" aria-label="Turn the picture" className="mt-2 flex flex-wrap items-center">
        <IconButton icon={ArrowLeft} label="Turn left" onPress={() => change(-STEP, 0)} />
        <IconButton icon={ArrowRight} label="Turn right" onPress={() => change(STEP, 0)} />
        <IconButton icon={ArrowUp} label="Tilt up" onPress={() => change(0, STEP)} />
        <IconButton icon={ArrowDown} label="Tilt down" onPress={() => change(0, -STEP)} />
        <Button onPress={() => setTurn({ across: 0, down: 0 })}>From the front</Button>
      </div>
      <p className="mt-2 text-fg-2">
        This is an illustration. The boxes are where they are on the page. The distance between them
        only shows what is painted first, and is not their z-index.
        {nodes.length > MOST && ` Only the first ${MOST} of ${nodes.length} layers are here.`}
      </p>
    </div>
  )
}
