'use client'

import { Menu, X } from 'lucide-react'
import { useRef } from 'react'
import { frameIconClass } from '@/components/ui/button-class'
import { CurriculumList, type CurriculumProps } from './curriculum-list'

/** Opens over the page, scrolled to where you are. */
export function CurriculumMenu({ lessons }: CurriculumProps) {
  const drawer = useRef<HTMLDialogElement>(null)
  const open = () => {
    drawer.current?.showModal()
    drawer.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' })
  }
  const close = () => drawer.current?.close()
  return (
    <>
      <button
        type="button"
        aria-label="Open curriculum"
        title="Open curriculum"
        aria-haspopup="dialog"
        onClick={open}
        className="flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control hover:bg-surface-2 xl:px-2 pointer-coarse:h-11 pointer-coarse:min-w-11"
      >
        <Menu size={16} aria-hidden />
        <span className="max-xl:hidden">Curriculum</span>
      </button>
      <dialog
        ref={drawer}
        aria-labelledby="drawer-title"
        onClick={(event) => event.target === event.currentTarget && close()}
        className="panel m-0 h-dvh max-h-none w-80 max-w-[85vw] overflow-auto border-r border-line bg-bg text-fg transition-transform backdrop:bg-scrim starting:open:-translate-x-full"
      >
        <div className="min-h-full">
          <div className="sticky top-0 z-1 flex min-h-14 items-center justify-between bg-bg pl-4 pr-2">
            <h2 id="drawer-title" className="text-section font-bold">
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
          <nav aria-label="Curriculum" className="**:scroll-mt-16">
            <CurriculumList lessons={lessons} onNavigate={close} />
          </nav>
        </div>
      </dialog>
    </>
  )
}
