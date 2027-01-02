'use client'

import { pickedWith } from '@/engines/css/picking'
import { useExperiment } from './context'
import { Section } from './section'
import { Removed, Spoken } from './told'
import { Value } from './xray-parts'

/** Below the preview of a lesson about selectors: how many elements the browser picks. */
export function Picks() {
  // Of the same moment: the preview answers a little after each change.
  const css = useExperiment((state) => state.measured!.css)
  const { picked, elements } = useExperiment((state) => state.measurement!)
  const changed = useExperiment(({ history }) => history.past.length + history.future.length > 0)
  const selector = pickedWith(css)?.at(-1)
  const name = <code className="font-mono wrap-anywhere">{selector}</code>
  const around = picked?.page.length
    ? ` It also picks ${picked.page.join(' and ')} around them.`
    : ''
  const count = picked?.paths.length ?? 0
  const problem = !selector
    ? 'There is no rule to read here. Either the code is empty, or a bracket, quote or comment is not closed.'
    : picked === null
      ? 'The browser does not understand this selector, so it skips the whole rule.'
      : count === 0 && !around && 'No element on this page fits this selector.'
  return (
    <>
      <Section level={2} title={problem ? 'Why nothing happened' : 'What happened'}>
        <p className="inline">
          {selector && name}
          {problem ? (
            <> {problem}</>
          ) : (
            <>
              {' '}
              picks <Value>{count}</Value> of the <Value>{elements.length}</Value> elements on this
              page.{around}
            </>
          )}
        </p>
      </Section>
      <Removed />
      <Spoken
        text={
          changed
            ? `${selector ?? ''} ${problem || `picks ${count} of the ${elements.length} elements on this page.${around}`}`.trim()
            : ''
        }
      />
    </>
  )
}
