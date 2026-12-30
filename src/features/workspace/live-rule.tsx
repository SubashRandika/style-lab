'use client'

import { declarationsFor, isComplete, readValue } from '@/engines/css/source'
import { useExperiment } from './context'

/** The declarations of the target as they are in the code, with the values that you can change here. */
export function LiveRule({ marked }: { marked: string[] }) {
  const css = useExperiment((state) => state.history.present.css)
  const target = useExperiment((state) => state.target)
  // While a bracket is open nobody can say where a rule ends, so this shows what is written.
  if (!isComplete(css))
    return <p className="font-mono text-label wrap-anywhere whitespace-pre-line">{css.trim()}</p>
  const declarations = declarationsFor(css, target)
  // The browser uses one declaration of a property, so only that one is marked.
  const used = marked.map((property) =>
    declarations.findLast(
      (one) =>
        one.property === property && one.value === readValue(css, target, property, () => true),
    ),
  )
  return (
    <p
      role="group"
      aria-label="The rule you are changing"
      className="font-mono text-label leading-8 wrap-anywhere"
    >
      {target} {'{ '}
      {declarations.map((one) => (
        <span key={one.start}>
          {one.property}:{' '}
          {used.includes(one) ? (
            <mark className="inline-block max-w-full rounded-control bg-accent px-1.5 leading-6 font-medium text-on-accent">
              {one.value}
            </mark>
          ) : (
            one.value
          )}
          {one.important && ' !important'};{' '}
        </span>
      ))}
      {'}'}
    </p>
  )
}
