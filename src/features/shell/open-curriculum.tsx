'use client'

import type { ReactNode } from 'react'

export const CURRICULUM = 'curriculum'

/** Opens the list of lessons over the page, scrolled to where you are. */
export function openCurriculum() {
  const drawer = document.getElementById(CURRICULUM) as HTMLDialogElement | null
  drawer?.showModal()
  drawer?.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' })
}

/** Opens it from inside a page that has the curriculum in its frame. */
export function OpenCurriculum({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={openCurriculum}
      className="cursor-pointer rounded-control underline underline-offset-4 pointer-coarse:min-h-11"
    >
      {children}
    </button>
  )
}
