'use client'

import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useId, useState } from 'react'
import { frameIconClass } from '@/components/ui/button-class'
import type { LessonLink } from '@/content/lessons'
import { modules } from '@/content/modules'

const item =
  'flex min-h-8 items-center rounded-control px-2 py-1 -outline-offset-2 hover:bg-surface-2 hover:text-fg aria-[current]:bg-surface-2 aria-[current]:text-fg pointer-coarse:min-h-11'

export type CurriculumProps = { lessons: LessonLink[] }

/** Every topic with its lessons, which open and close. The topic of the current page starts open. */
export function CurriculumList({
  lessons,
  onNavigate,
}: CurriculumProps & { onNavigate?: () => void }) {
  const pathname = usePathname()
  const id = useId()
  const current = pathname.split('/')[2] ?? ''
  const [arrived, setArrived] = useState(current)
  const [open, setOpen] = useState([current])
  if (arrived !== current) {
    setArrived(current)
    setOpen([...open, current])
  }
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
      {modules.map(({ slug, title }) => {
        const own = lessons.filter((lesson) => lesson.module === slug)
        const isOpen = open.includes(slug)
        return (
          <li key={slug}>
            <div className="flex items-center">
              <Link {...link(`/learn/${slug}`)} className={`${item} flex-1 font-medium`}>
                {title}
              </Link>
              {own.length > 0 && (
                <button
                  type="button"
                  aria-label={`${title} lessons`}
                  aria-expanded={isOpen}
                  aria-controls={id + slug}
                  onClick={() =>
                    setOpen(isOpen ? open.filter((one) => one !== slug) : [...open, slug])
                  }
                  className={frameIconClass}
                >
                  <ChevronRight
                    size={16}
                    aria-hidden
                    className={`transition-transform ${isOpen ? 'rotate-90' : ''}`}
                  />
                </button>
              )}
            </div>
            {own.length > 0 && (
              <ul id={id + slug} hidden={!isOpen} className="mb-2 ml-3 border-l border-line pl-1">
                {own.map((lesson) => (
                  <li key={lesson.path}>
                    <Link
                      {...link(lesson.path)}
                      className={`${item} text-fg-2 ${lesson.code ? 'font-mono' : ''}`}
                    >
                      {lesson.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        )
      })}
    </ul>
  )
}
