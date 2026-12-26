'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { navigation } from '@/content/areas'

/** In the top bar on wide screens, fixed to the bottom on phones. */
export function MainNav() {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Main"
      className="max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:h-14 max-md:border-t max-md:border-line max-md:bg-bg md:ml-3 md:self-stretch"
    >
      <ul className="flex h-full">
        {navigation.map(({ path, title }) => {
          const here = pathname === path
          const inside = path === '/' && /^\/(learn|reference)/.test(pathname)
          return (
            <li key={path} className="max-md:flex-1">
              <Link
                href={path}
                aria-current={here ? 'page' : inside ? 'true' : undefined}
                className="flex h-full items-center justify-center border-transparent px-3 text-fg-2 -outline-offset-2 hover:text-fg aria-[current]:border-accent aria-[current]:font-medium aria-[current]:text-fg max-md:border-t-2 md:border-b-2"
              >
                {title}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
