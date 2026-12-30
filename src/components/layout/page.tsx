import type { ReactNode } from 'react'

/** A reading page: its title and one-line summary on a strip of the mat, then the content. */
export function Page({
  above,
  title,
  summary,
  children,
}: {
  /** What stands above the title, such as the logo on a page without a header. */
  above?: ReactNode
  title: ReactNode
  summary: ReactNode
  children?: ReactNode
}) {
  return (
    <>
      <div className="mat">
        <div className="mx-auto max-w-5xl px-4 pt-7 pb-9 sm:px-6">
          {above}
          <h1 className="mb-2 text-title font-bold wrap-anywhere">{title}</h1>
          <p className="max-w-text text-lesson">{summary}</p>
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</div>
    </>
  )
}
