'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { diagnose } from '@/engines/diagnostics/diagnose'
import { newStep } from '@/stores/experiment'
import { useBench, useExperiment } from './context'
import { knownValues } from './controls'
import { explain, plainText } from './explain'
import { Section } from './section'

/** Long enough that a drag or a run of key presses is announced once, when it is over. */
const QUIET = 600

export function Outcome() {
  const { writes, properties, arena, store, stores } = useBench()
  const target = useExperiment((state) => state.target)
  // Shown only once there is a measurement, with the CSS it was made from, so that everything here
  // describes the same moment and is drawn once for each change.
  const measurement = useExperiment((state) => state.measurement)!
  const css = useExperiment((state) => state.measured!.css)
  const changed = useExperiment(({ history }) => history.past.length + history.future.length > 0)
  const isPlaying = useExperiment((state) => state.motion?.playing ?? false)
  const hasMotion = useExperiment((state) => state.motion !== undefined)
  const main = properties[0]!
  const problems = diagnose(
    css,
    target,
    properties.map(({ property, requires, control }) => ({
      property,
      requires,
      known: knownValues(control),
    })),
    measurement,
    // Where the other state of a movement is shown, its rule wins for everything that moves.
  ).filter(
    ({ id }) => !hasMotion || !/^overridden:/.test(id) || id === `overridden:${main.property}`,
  )
  const parts = explain(main.property, main.control, measurement)
  const stopping = [
    'unclosed',
    'no-target',
    'hidden',
    `invalid:${main.property}`,
    `unknown:${main.property}`,
    `overridden:${main.property}`,
    ...main.requires.map((rule) => rule.id),
  ]
  const stopped = parts.length === 0 || problems.some(({ id }) => stopping.includes(id))
  const { removed } = measurement
  // Two sides are always there in the Arena, so it says which one this is about.
  const where = arena ? ` in ${store === stores.a ? 'A' : 'B'}` : ''

  const text = changed
    ? [...problems.map(({ message }) => message), plainText(parts)].join(' ').trim()
    : ''
  const [spoken, setSpoken] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => setSpoken(text), QUIET)
    return () => clearTimeout(timer)
  }, [text])

  if (isPlaying)
    return (
      <Section level={2} title="What happened">
        <p className="inline">
          It is playing. What the browser measures appears here when it stops.
        </p>
      </Section>
    )
  return (
    <>
      {problems.length > 0 && (
        <Section
          level={2}
          title={`${stopped ? 'Why nothing happened' : 'Something has no effect'}${where}`}
        >
          <ul className="mt-1 flex flex-col gap-3">
            {problems.map(({ id, message, fix }) => (
              <li key={id} className="flex flex-col items-start gap-2">
                <p>{message}</p>
                {fix && (
                  <Button
                    onPress={() => {
                      const step = newStep()
                      for (const one of writes) {
                        one.getState().setValue(fix.property, fix.value, undefined, step)
                        one.getState().settle()
                      }
                    }}
                  >
                    <span>
                      Use{' '}
                      <code className="font-mono">
                        {fix.property}: {fix.value}
                      </code>
                    </span>
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}
      {parts.length > 0 && (
        <Section level={2} title={`What happened${where}`}>
          <p className="inline">
            {parts.map((part, index) =>
              typeof part === 'string' ? (
                part
              ) : (
                <span key={index} className="font-mono text-measure">
                  {part.measured}
                </span>
              ),
            )}
          </p>
        </Section>
      )}
      {removed.length > 0 && (
        <Section level={2} title="Taken out for safety">
          <p className="inline">
            The preview leaves out <code className="font-mono">{removed.join(', ')}</code>. Scripts
            and content from other places never run or load here.
          </p>
        </Section>
      )}
      <p role="status" className="sr-only">
        {spoken}
      </p>
    </>
  )
}
