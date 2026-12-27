'use client'

import { useEffect, useRef, type ReactNode } from 'react'

type Props = {
  title: string
  children: ReactNode
  /** For a section that appears because of a button elsewhere: brings it into view and reads it. */
  arrive?: boolean
}

/** One part of the inspector. */
export function Section({ title, children, arrive }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (arrive) heading.current?.focus()
  }, [arrive])
  return (
    <section className="border-t border-line px-4 py-4 first:border-t-0 first:pt-1">
      <h3 ref={heading} tabIndex={arrive ? -1 : undefined} className="mb-2 font-medium">
        {title}
      </h3>
      {children}
    </section>
  )
}
