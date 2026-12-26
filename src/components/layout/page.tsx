import type { ReactNode } from 'react'

/** A reading page: title, one-line summary and content. */
export function Page({
  title,
  summary,
  children,
}: {
  title: string
  summary: string
  children?: ReactNode
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="mb-2 text-title font-semibold">{title}</h1>
      <p className="mb-8 max-w-[70ch] text-lesson text-fg-2">{summary}</p>
      {children}
    </div>
  )
}
