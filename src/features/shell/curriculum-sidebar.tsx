'use client'

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { frameIconClass } from '@/components/ui/button-class'
import { usePreferences } from '@/stores/preferences'
import { CurriculumList, type CurriculumProps } from './curriculum-list'

/**
 * Hidden or shown by a data attribute on <html> rather than by React, so a saved choice is already
 * right in the first paint.
 */
export function CurriculumSidebar({ lessons }: CurriculumProps) {
  const open = usePreferences((state) => state.sidebarOpen)
  const label = open ? 'Hide curriculum' : 'Show curriculum'
  const Icon = open ? PanelLeftClose : PanelLeftOpen
  return (
    <nav
      aria-label="Curriculum"
      className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 flex-col border-r border-line sidebar-closed:w-12 xl:flex"
    >
      <div className="flex min-h-12 items-center pl-4 pr-2 sidebar-closed:justify-center sidebar-closed:px-0">
        <h2 className="mr-auto font-semibold sidebar-closed:hidden">Curriculum</h2>
        <button
          type="button"
          aria-label={label}
          title={label}
          onClick={() => usePreferences.setState({ sidebarOpen: !open })}
          className={frameIconClass}
        >
          <Icon size={16} aria-hidden />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto sidebar-closed:hidden">
        <CurriculumList lessons={lessons} />
      </div>
    </nav>
  )
}
