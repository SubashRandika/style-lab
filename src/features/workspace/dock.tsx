'use client'

import { lazy, Suspense, useState } from 'react'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { usePreferences } from '@/stores/preferences'
import { useBench } from './context'
import { ControlGroup, PropertyControl } from './controls'
import { HistoryButtons } from './history-buttons'
import { LiveRule } from './live-rule'
import { Section } from './section'

const TypedValue = lazy(() =>
  import('./typed-value').then((file) => ({ default: file.TypedValue })),
)

const SelectorDock = lazy(() =>
  import('./selector-dock').then((file) => ({ default: file.SelectorDock })),
)

/** Everything you can change in a lesson or an experiment, right below what it changes. */
export function Dock() {
  return (
    <section aria-label="Values" className="panel flex flex-col gap-2 rounded-panel px-4 py-2">
      {useBench().language === 'matches' ? (
        <Suspense>
          <SelectorDock />
        </Suspense>
      ) : (
        <Values />
      )}
    </section>
  )
}

function Values() {
  const { experiment, properties, practice } = useBench()
  // A task can need any of the controls, so Explorer shows them while one is running.
  const all = usePreferences((state) => state.mode !== 'explorer') || practice.task > 0
  const [main, ...others] = properties
  const together = all
    ? others
    : others.filter(({ property }) => experiment.basics?.includes(property))
  const [chosen, setChosen] = useState<string>()
  const open = together.find(({ property }) => property === chosen) ?? together[0]
  return (
    <>
      <div className="flex flex-wrap items-start gap-x-4">
        <div className="min-w-60 flex-1">
          <LiveRule marked={[main!.property, ...(open ? [open.property] : [])]} />
        </div>
        <HistoryButtons />
      </div>
      <ControlGroup>
        <PropertyControl info={main!} main />
      </ControlGroup>
      {open && (
        <div className="border-t border-line pt-2">
          <ControlGroup>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
              <div className="flex flex-col gap-1">
                <h2 className="font-sans font-semibold">Change it together with</h2>
                <SegmentedControl
                  label="Change it together with"
                  value={open.property}
                  options={together.map(({ property }) => ({
                    value: property,
                    label: <code className="font-mono">{property}</code>,
                  }))}
                  onChange={setChosen}
                />
              </div>
              <div className="min-w-56 flex-1">
                <PropertyControl key={open.property} info={open} />
              </div>
            </div>
          </ControlGroup>
        </div>
      )}
      {all && (
        <div className="border-t border-line py-2">
          <Section level={2} title="Type any value">
            <ControlGroup>
              <Suspense>
                <TypedValue />
              </Suspense>
            </ControlGroup>
          </Section>
        </div>
      )}
    </>
  )
}
