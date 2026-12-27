'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { LessonLink } from '@/content/lessons'
import { modules } from '@/content/modules'

const item =
  'flex min-h-8 items-center rounded-control px-2 py-1 text-fg-2 -outline-offset-2 hover:bg-surface-2 hover:text-fg aria-[current]:bg-surface-2 aria-[current]:text-fg pointer-coarse:min-h-11'

export type CurriculumProps = { lessons: LessonLink[] }

export function CurriculumList({
  lessons,
  onNavigate,
}: CurriculumProps & { onNavigate?: () => void }) {
  const pathname = usePathname()
  const link = (path: string) => ({
    href: path,
    onClick: onNavigate,
    'aria-current': pathname === path ? ('page' as const) : undefined,
  })
  return (
    <ul className="px-2 pb-6">
      <li className="mb-2 border-b border-line pb-2">
        <Link {...link('/learn')} className={item}>
          All CSS features
        </Link>
      </li>
      {modules.map((module) => (
        <li key={module.slug}>
          <Link {...link(`/learn/${module.slug}`)} className={item}>
            {module.title}
          </Link>
          <ul className="pl-3 empty:hidden">
            {lessons
              .filter((lesson) => lesson.module === module.slug)
              .map((lesson) => (
                <li key={lesson.path}>
                  <Link
                    {...link(lesson.path)}
                    className={`${item} ${lesson.code ? 'font-mono' : ''}`}
                  >
                    {lesson.title}
                  </Link>
                </li>
              ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}
