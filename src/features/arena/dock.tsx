'use client'

import { useEffect, useRef } from 'react'
import { useStore } from 'zustand'
import { Button } from '@/components/ui/button'
import type { Comparison } from '@/content/comparisons/schema'
import { Changing } from '@/features/studio/changing'
import { useBench, useExperiment, usePick } from '@/features/workspace/context'
import { HistoryButtons } from '@/features/workspace/history-buttons'
import { LiveRule } from '@/features/workspace/live-rule'
import type { ExperimentStore } from '@/stores/experiment'
import { Reach } from './reach'

export type Try = Comparison['tries'][number]

const isMeasured = (state: ReturnType<ExperimentStore['getState']>) =>
  state.measurement !== undefined
const has = (className: string | undefined, { on }: Try) =>
  className?.split(/\s+/).includes(on.slice(1)) ?? false

/** What is worth changing in a comparison, right below the two papers. */
export function ArenaDock({
  tries,
  opened,
  onOpen,
}: {
  tries: Try[]
  /** What was asked for here, unless a control in the list is open. */
  opened: Try | undefined
  onOpen: (one: Try | undefined) => void
}) {
  const { properties, stores } = useBench()
  const pick = usePick()
  const elements = useExperiment((state) => state.measurement?.elements)
  const selected = useExperiment((state) => state.measurement?.selected?.path)
  const a = useStore(stores.a, isMeasured)
  const b = useStore(stores.b!, isMeasured)
  const chosen = elements?.find(({ path }) => path === selected)?.className
  // The control is for the selected element, so it waits until that is the one that was asked for.
  const open = opened && has(chosen, opened) ? opened : undefined
  const info = properties.find(({ property }) => property === open?.property)
  const control = useRef<HTMLDivElement>(null)
  const asked = useRef(false)

  // Only a press brings the focus here, not a control that is still open from before.
  useEffect(() => {
    const box = control.current
    if (!asked.current || !box) return
    asked.current = false
    const first =
      box.querySelector('[type=range]') ??
      box.querySelector('input:checked') ??
      box.querySelector('input, button')
    if (first instanceof HTMLElement) first.focus()
  }, [info])

  return (
    <section aria-label="Values" className="panel flex flex-col gap-2 rounded-panel px-4 py-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 className="font-sans font-semibold">Try changing</h2>
        <ul className="flex flex-wrap gap-2">
          {tries.map((one) => {
            const isOpen = one === open
            const element = elements?.find(({ className }) => has(className, one))
            return (
              <li key={one.on + one.property}>
                <Button
                  variant={isOpen ? 'primary' : 'secondary'}
                  isExpanded={isOpen}
                  isDisabled={!a || !b || !element}
                  onPress={() => {
                    if (isOpen) return onOpen(undefined)
                    if (!has(chosen, one)) pick(element!.path)
                    asked.current = true
                    onOpen(one)
                  }}
                >
                  <span className="font-mono">{one.property}</span>
                  <span>
                    of <span className="font-mono">{one.on}</span>
                  </span>
                </Button>
              </li>
            )
          })}
        </ul>
        <HistoryButtons />
      </div>
      {info && (
        <div ref={control} className="border-t border-line pt-1">
          <Changing
            key={info.property}
            info={info}
            all={properties}
            Around={Reach}
            before={<LiveRule marked={[info.property]} />}
          />
        </div>
      )}
    </section>
  )
}
