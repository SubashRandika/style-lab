'use client'

import { Menu, X } from 'lucide-react'
import { useRef } from 'react'
import { frameIconClass } from '@/components/ui/button-class'
import { CurriculumList, type CurriculumProps } from './curriculum-list'

/** The curriculum on screens too narrow for a sidebar. */
export function CurriculumMenu({ lessons }: CurriculumProps) {
  const drawer = useRef<HTMLDialogElement>(null)
  const close = () => drawer.current?.close()
  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-label="Open curriculum"
        title="Open curriculum"
        aria-haspopup="dialog"
        onClick={() => drawer.current?.showModal()}
        className={frameIconClass}
      >
        <Menu size={16} aria-hidden />
      </button>
      <dialog
        ref={drawer}
        aria-labelledby="drawer-title"
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] overflow-auto border-r border-line bg-bg text-fg transition-transform backdrop:bg-scrim starting:open:-translate-x-full"
      >
        <div className="min-h-full">
          <div className="flex min-h-14 items-center justify-between pl-4 pr-2">
            <h2 id="drawer-title" className="font-semibold">
              Curriculum
            </h2>
            <button
              type="button"
              aria-label="Close"
              title="Close"
              onClick={close}
              className={frameIconClass}
            >
              <X size={16} aria-hidden />
            </button>
          </div>
          <CurriculumList lessons={lessons} onNavigate={close} />
        </div>
      </dialog>
    </div>
  )
}
