import { Planned } from '@/components/ui/planned'
import { lessonPath, lessons } from '@/content/lessons'
import { modules } from '@/content/modules'
import Link from 'next/link'
import { HomeLead } from './home-lead'

export function Home() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <HomeLead />
      <section aria-labelledby="modules" className="border-t border-line pt-8">
        <h2 id="modules" className="text-section font-semibold">
          All modules
        </h2>
        <p className="mb-5 max-w-[70ch] text-fg-2">
          One sample lesson is open so far. The rest are planned and will be added module by module.
        </p>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {modules.map((module) => {
            const ready = lessons.filter((lesson) => lesson.module === module.slug)
            return (
              <li
                key={module.slug}
                id={module.slug}
                className="flex scroll-mt-20 items-start justify-between gap-4 border-t border-line py-3 target:bg-surface-2"
              >
                <div>
                  <h3 className="font-medium">{module.title}</h3>
                  <p className="text-fg-2">{module.summary}</p>
                  {ready.map((lesson) => (
                    <Link
                      key={lesson.slug}
                      href={lessonPath(lesson)}
                      className="mt-1 inline-flex min-h-8 items-center font-mono text-accent underline underline-offset-4 pointer-coarse:min-h-11"
                    >
                      {lesson.title}
                    </Link>
                  ))}
                </div>
                {ready.length === 0 && <Planned />}
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
