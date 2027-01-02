'use client'

import { useEffect, useState } from 'react'
import { useExperiment } from './context'
import { Section } from './section'

/** Long enough that a drag or a run of key presses is announced once, when it is over. */
const QUIET = 600

/** Tells screen readers what happened. */
export function Spoken({ text }: { text: string }) {
  const [spoken, setSpoken] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => setSpoken(text), QUIET)
    return () => clearTimeout(timer)
  }, [text])
  return (
    <p role="status" className="sr-only">
      {spoken}
    </p>
  )
}

export function Removed() {
  const removed = useExperiment((state) => state.measurement!.removed)
  return (
    removed.length > 0 && (
      <Section level={2} title="Taken out for safety">
        <p className="inline">
          The preview leaves out <code className="font-mono">{removed.join(', ')}</code>. Scripts
          and content from other places never run or load here.
        </p>
      </Section>
    )
  )
}
