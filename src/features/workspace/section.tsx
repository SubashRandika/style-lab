import type { ReactNode } from 'react'

/** One part of the inspector. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line px-4 py-4 first:border-t-0 first:pt-1">
      <h3 className="mb-2 font-medium">{title}</h3>
      {children}
    </section>
  )
}
