'use client'

import type { ReactNode } from 'react'
import { useStore } from 'zustand'
import type { PropertyInfo } from '@/content/experiments/schema'
import { isComplete, readValue } from '@/engines/css/source'
import { blocked } from '@/engines/diagnostics/diagnose'
import { BenchContext, useBench, type Side } from '@/features/workspace/context'
import type { ExperimentStore } from '@/stores/experiment'

type State = ReturnType<ExperimentStore['getState']>

/** Why a change to this property would do nothing on that side, if so. */
function obstacle({ measurement, history }: State, { requires }: PropertyInfo) {
  if (!isComplete(history.present.css)) return 'A bracket in its code is not closed.'
  if (!measurement) return
  if (!measurement.target) return 'It does not have the selected element.'
  return blocked(requires, measurement)?.explain
}

/**
 * Says where a change to a property goes before it is made. With "Change both" on, that is every
 * side on which the property can do something.
 */
export function Reach({ info, children }: { info: PropertyInfo; children: ReactNode }) {
  const bench = useBench()
  const { stores, side, arena, store } = bench
  const a = useStore(stores.a)
  const b = useStore(stores.b ?? stores.a)
  const both = arena?.both ?? false
  const sides = [
    { name: 'A', id: 'a' as Side, store: stores.a, state: a, why: obstacle(a, info) },
    { name: 'B', id: 'b' as Side, store: stores.b ?? stores.a, state: b, why: obstacle(b, info) },
  ]
  const able = sides.filter(({ why }) => !why)
  const own = sides.find(({ id }) => id === side)!
  // With no side that can use it, the change goes to both and the outcome below says why.
  const reached = both ? (able.length > 0 ? able : sides) : [own]
  const shown = reached.includes(own) ? own : reached[0]!
  const other = reached.find((one) => one !== shown)
  const left = both && able.length === 1 ? sides.find(({ why }) => why) : undefined

  const valueOf = ({ state }: (typeof sides)[number]) =>
    readValue(state.history.present.css, state.target, info.property)
  const second = other && valueOf(other)
  const differs = other && second !== valueOf(shown)

  return (
    <BenchContext
      value={{
        ...bench,
        store: both ? shown.store : store,
        writes: reached.map((one) => one.store),
      }}
    >
      <p className="py-1 text-fg-2 in-[li]:pl-6">
        {other ? 'Changes A and B.' : `Changes only ${shown.name}.`}
        {left && ` In ${left.name} it would do nothing: ${left.why}`}
        {differs && (
          <>
            {' '}
            {second === undefined ? (
              `${other.name} does not set it yet`
            ) : (
              <>
                {other.name} has <code className="font-mono text-fg">{second}</code> now
              </>
            )}
            , and gets the same value.
          </>
        )}
      </p>
      {children}
    </BenchContext>
  )
}
