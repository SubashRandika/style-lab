'use client'

import { useSyncExternalStore } from 'react'
import { browserAccepts } from '@/engines/css/source'
import { useBench } from '../context'
import { Section } from '../section'

const never = () => () => {}

/** For a feature that only some browsers have. The browser itself says whether it is one of them. */
export function Support({ text }: { text: string }) {
  const { property } = useBench().experiment
  // Nothing is known on the server.
  const has = useSyncExternalStore(
    never,
    () => browserAccepts(property, 'initial'),
    () => undefined,
  )
  return (
    <Section title="Only in some browsers">
      <p>{text}</p>
      {has !== undefined && (
        <p>
          {has
            ? 'The browser you are using has it.'
            : 'The browser you are using does not have it, so changing it here does nothing. The rest of the example still works.'}
        </p>
      )}
    </Section>
  )
}
