'use client'

import { useEffect, useRef, type ReactNode } from 'react'

type Props = {
  title: string
  children: ReactNode
  /** 2 outside the panel, where the heading is on the same line as the text. */
  level?: 2 | 3
  /** For a section that appears because of a button elsewhere: brings it into view and reads it. */
  arrive?: boolean
}

/** One part of the panel or of the readout. */
export function Section({ title, children, level = 3, arrive }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (arrive) heading.current?.focus()
  }, [arrive])
  if (level === 2)
    return (
      <section>
        <h2 className="mr-3 inline font-sans font-semibold">{title}</h2>
        {children}
      </section>
    )
  return (
    <section className="border-t border-line px-4 py-4 first:border-t-0 first:pt-1">
      <h3
        ref={heading}
        tabIndex={arrive ? -1 : undefined}
        className="mb-2 font-display text-section font-bold"
      >
        {title}
      </h3>
      {children}
    </section>
  )
}
