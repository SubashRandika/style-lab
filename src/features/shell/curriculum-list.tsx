'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { lessonPath, lessons } from '@/content/lessons'
import { modules } from '@/content/modules'

export function CurriculumList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const ready = modules.filter((module) => lessons.some((lesson) => lesson.module === module.slug))
  const planned = modules.filter((module) => !ready.includes(module))
  return (
    <div className="flex flex-col gap-5 px-2 pb-6">
      {ready.map((module) => (
        <section key={module.slug}>
          <h3 className="px-2 pb-1 font-medium">{module.title}</h3>
          <ul>
            {lessons
              .filter((lesson) => lesson.module === module.slug)
              .map((lesson) => (
                <li key={lesson.slug}>
                  <Link
                    href={lessonPath(lesson)}
                    onClick={onNavigate}
                    aria-current={pathname === lessonPath(lesson) ? 'page' : undefined}
                    className={`flex min-h-8 items-center rounded-control px-2 text-fg-2 -outline-offset-2 hover:bg-surface-2 hover:text-fg aria-[current]:bg-surface-2 aria-[current]:text-fg pointer-coarse:min-h-11 ${lesson.code ? 'font-mono' : ''}`}
                  >
                    {lesson.title}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <section>
        <h3 className="px-2 pb-1 font-medium">Planned modules</h3>
        <ul className="text-fg-2">
          {planned.map((module) => (
            <li key={module.slug} className="px-2 py-1">
              {module.title}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
