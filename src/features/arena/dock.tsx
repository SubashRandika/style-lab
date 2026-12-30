'use client'

import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import type { Comparison } from '@/content/comparisons/schema'
import { Changing } from '@/features/studio/changing'
import { useBench, useExperiment, usePick } from '@/features/workspace/context'
import { HistoryButtons } from '@/features/workspace/history-buttons'
import { LiveRule } from '@/features/workspace/live-rule'
import { Reach } from './reach'

const hasClass = (className: string | undefined, selector: string) =>
  className?.split(/\s+/).includes(selector.slice(1))

/** What is worth changing in a comparison, right below the two papers. */
export function ArenaDock({
  tries,
  opened,
  onOpen,
}: {
  tries: Comparison['tries']
  /** The property whose control is open here. */
  opened: string | undefined
  onOpen: (property: string | undefined) => void
}) {
  const { properties, store } = useBench()
  const pick = usePick()
  const selected = useExperiment(
    ({ measurement }) =>
      measurement?.elements.find(({ path }) => path === measurement.selected?.path)?.className,
  )
  const info = properties.find(({ property }) => property === opened)
  const control = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = control.current
    const first =
      box?.querySelector('[type=range]') ??
      box?.querySelector('input:checked') ??
      box?.querySelector('input, button')
    if (opened && first instanceof HTMLElement) first.focus()
  }, [opened])

  return (
    <section aria-label="Values" className="panel flex flex-col gap-2 rounded-panel px-4 py-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 className="font-sans font-semibold">Try changing</h2>
        <ul className="flex flex-wrap gap-2">
          {tries.map(({ on, property }) => {
            const isOpen = property === opened && hasClass(selected, on) === true
            return (
              <li key={on + property}>
                <Button
                  variant={isOpen ? 'primary' : 'secondary'}
                  isExpanded={isOpen}
                  onPress={() => {
                    if (isOpen) return onOpen(undefined)
                    const element = store
                      .getState()
                      .measurement?.elements.find(({ className }) => hasClass(className, on))
                    if (element) pick(element.path)
                    onOpen(property)
                  }}
                >
                  <span className="font-mono">{property}</span>
                  <span>
                    of <span className="font-mono">{on}</span>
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
