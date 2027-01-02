'use client'

import { ValueTiles } from '@/components/ui/value-tiles'
import { lastRule, writeSelector } from '@/engines/css/picking'
import { tidy } from '@/engines/css/source'
import { newStep } from '@/stores/experiment'
import { useBench, useExperiment } from './context'
import { ControlGroup } from './controls'
import { HistoryButtons } from './history-buttons'

/** In a lesson about selectors: the selector of the last rule, and others to choose from. */
export function SelectorDock() {
  const { experiment, writes } = useBench()
  const css = useExperiment((state) => state.history.present.css)
  const options = experiment.selectors!
  const chain = lastRule(css)
  const selector = chain?.at(-1)!.selector
  const chosen = options.find(({ value }) => selector && tidy(value) === tidy(selector))?.value
  const choose = (next: string) => {
    const step = newStep()
    for (const one of writes) {
      const { history, edit } = one.getState()
      edit({ css: writeSelector(history.present.css, next) }, undefined, step)
    }
  }
  return (
    <>
      <div className="flex flex-wrap items-start gap-x-4">
        <p
          role="group"
          aria-label="The rule you are changing"
          className="min-w-60 flex-1 font-mono text-label leading-8 wrap-anywhere"
        >
          {chain ? (
            <>
              {chain.slice(0, -1).map((one) => `${one.selector} { `)}
              <mark className="inline-block max-w-full rounded-control bg-accent px-1.5 leading-6 font-medium text-on-accent">
                {selector}
              </mark>
              {' { '}
              {chain.at(-1)!.declarations.map((one) => `${one.property}: ${one.value}; `)}
              {'} '.repeat(chain.length)}
            </>
          ) : (
            css.trim()
          )}
        </p>
        <HistoryButtons />
      </div>
      <ControlGroup>
        {selector && !chosen && (
          <p className="mb-1 text-fg-2">
            Set to <code className="font-mono">{selector}</code> in the code.
          </p>
        )}
        <ValueTiles label="Selector" options={options} value={chosen} onChange={choose} />
      </ControlGroup>
    </>
  )
}
