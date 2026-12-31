'use client'

import { Check, Minus } from 'lucide-react'
import { useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { conditionsOf, writeQuery, type Condition } from '@/engines/css/queries'
import { isComplete } from '@/engines/css/source'
import { useBench, useExperiment, useSource } from '@/features/workspace/context'
import { Value } from '@/features/workspace/xray-parts'
import { LIMITS } from './size'

const MOST = { px: 2000, em: 125, rem: 125 }

/** Every media and container query of the code: whether it applies now, and its sizes to change. */
export function Breakpoints() {
  const { css } = useSource()
  const width = useExperiment((state) => state.measurement?.width)
  const answers = useExperiment((state) => state.measurement?.queries)
  const shown = useExperiment((state) => state.measured?.css === state.history.present.css)
  if (!isComplete(css))
    return (
      <p>
        A bracket, quote or comment in the CSS is not closed yet. Its queries appear after that.
      </p>
    )
  const conditions = conditionsOf(css)
  if (conditions.length === 0)
    return (
      <p>
        This CSS has no media or container queries. What changes with the size follows from its
        values.
      </p>
    )
  // The browser leaves out what it cannot read. Then nobody can say which answer is for which query.
  const known = shown && answers?.length === conditions.length ? answers : undefined
  const marks = [
    ...new Set(
      conditions.flatMap(({ kind, sizes }) =>
        kind === 'media'
          ? sizes.flatMap(({ feature, px }) => (feature.endsWith('width') && px ? px : []))
          : [],
      ),
    ),
  ].sort((a, b) => a - b)
  return (
    <>
      {width !== undefined && marks.length > 0 && <Line marks={marks} width={width} />}
      <ul className="grid gap-x-8 lg:grid-cols-2">
        {conditions.map((condition, index) => (
          <One key={index} index={index} {...condition} answer={known?.[index]} />
        ))}
      </ul>
    </>
  )
}

/** A picture of the list below it. */
function Line({ marks, width }: { marks: number[]; width: number }) {
  const most = Math.max(width, marks.at(-1)!) * 1.1
  const at = (px: number) => ({ left: `${(px / most) * 100}%` })
  return (
    <div aria-hidden className="relative mb-2 h-10 border-b border-control">
      <div className="drawn absolute bottom-0 h-1 bg-measure" style={{ width: at(width).left }} />
      {marks.map((px) => (
        <span
          key={px}
          style={at(px)}
          className="absolute bottom-0 border-l border-dashed border-fg pb-4 pl-1 font-mono text-label"
        >
          {px}px
        </span>
      ))}
    </div>
  )
}

function One({
  kind,
  condition,
  sizes,
  index,
  answer,
}: Condition & { index: number; answer?: { on: number; of: number } }) {
  const { store } = useBench()
  // The end of the scale stays where it is while somebody drags.
  const [ends] = useState(() => sizes.map(({ value, unit }) => Math.max(MOST[unit], value)))
  const on = answer !== undefined && answer.on > 0
  return (
    <li className="border-t border-line py-2">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-mono">
          @{kind} {condition}
        </span>
        {answer && (
          <span className="flex items-center gap-1">
            {on ? (
              <Check size={16} aria-hidden className="text-success" />
            ) : (
              <Minus size={16} aria-hidden className="text-fg-2" />
            )}
            {on ? 'Applies' : 'Does not apply'}
            {kind === 'container' && (
              <span className="text-fg-2">
                {' '}
                (<Value>{answer.on}</Value> of <Value>{answer.of}</Value>{' '}
                {answer.of === 1 ? 'element' : 'elements'})
              </span>
            )}
          </span>
        )}
      </p>
      {sizes.map((size, at) => (
        <Slider
          key={at}
          code
          label={`${size.feature} of query ${index + 1}`}
          value={size.value}
          min={0}
          max={ends[at] ?? LIMITS.width}
          step={size.unit === 'px' ? 1 : 0.25}
          unit={size.unit}
          onChange={(value) => {
            const { css } = store.getState().history.present
            const now = conditionsOf(css)[index]?.sizes[at]
            if (now)
              store.getState().edit({ css: writeQuery(css, now, value) }, `query-${index}-${at}`)
          }}
          onChangeEnd={() => store.getState().settle()}
        />
      ))}
    </li>
  )
}
