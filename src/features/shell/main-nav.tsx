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
      className="max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:h-14 max-md:bg-bg max-md:p-1.5 md:ml-3"
    >
      <ul className="flex h-full gap-1">
        {navigation.map(({ path, title }) => {
          const here = pathname === path
          const inside =
            path === '/' ? /^\/(learn|reference)/.test(pathname) : pathname.startsWith(`${path}/`)
          return (
            <li key={path} className="max-md:flex-1">
              <Link
                href={path}
                aria-current={here ? 'page' : inside ? 'true' : undefined}
                className="flex h-full items-center justify-center rounded-control px-3 font-medium hover:bg-surface-2 aria-[current]:bg-accent aria-[current]:text-on-accent md:min-h-9 pointer-coarse:min-h-11"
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
