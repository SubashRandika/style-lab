import { CircleHelp, Settings } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Wordmark } from '@/components/layout/wordmark'
import { frameIconClass } from '@/components/ui/button-class'
import { lessonLinks } from '@/content/lessons'
import { SearchButton } from '@/features/search/search-button'
import { CurriculumMenu } from './curriculum-menu'
import { CurriculumSidebar } from './curriculum-sidebar'
import { MainNav } from './main-nav'
import { ModeSelect } from './mode-select'
import { ThemeToggle } from './theme-toggle'

/** The frame around every screen. Learning screens also get the curriculum. */
export function AppShell({
  curriculum = false,
  children,
}: {
  curriculum?: boolean
  children: ReactNode
}) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-40 bg-surface-1 focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      {/* Named, like main below, because the page in a preview can have both as well. */}
      <header
        aria-label="StyleLab"
        className="sticky top-0 z-20 flex h-14 items-center gap-1 border-b border-line bg-bg px-2 sm:px-4"
      >
        {curriculum && <CurriculumMenu lessons={lessonLinks} />}
        <Link href="/" className="rounded-control px-1">
          <Wordmark />
        </Link>
        <MainNav />
        <div className="ml-auto flex items-center gap-1">
          <SearchButton />
          <div className="mx-2 hidden lg:block">
            <ModeSelect />
          </div>
          <ThemeToggle />
          <Link
            href="/help"
            aria-label="Help"
            title="Help"
            className={`${frameIconClass} max-md:hidden`}
          >
            <CircleHelp size={16} aria-hidden />
          </Link>
          <Link href="/settings" aria-label="Settings" title="Settings" className={frameIconClass}>
            <Settings size={16} aria-hidden />
          </Link>
        </div>
      </header>
      <div className="flex max-md:pb-14">
        {curriculum && <CurriculumSidebar lessons={lessonLinks} />}
        <main id="main" aria-label="StyleLab" tabIndex={-1} className="min-w-0 flex-1 outline-none">
          {children}
        </main>
      </div>
    </>
  )
}
