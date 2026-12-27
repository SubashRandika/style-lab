import Link from 'next/link'
import { features } from '@/content/curriculum'
import { lessonLinks, lessons } from '@/content/lessons'
import { modules } from '@/content/modules'
import { HomeLead } from './home-lead'

const link = 'text-accent underline underline-offset-4'

export function Home() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <HomeLead
        lessons={lessonLinks.map((link, index) => ({ ...link, summary: lessons[index]!.summary }))}
      />
      <section aria-labelledby="modules" className="border-t border-line pt-8">
        <h2 id="modules" className="text-section font-semibold">
          All modules
        </h2>
        <p className="mb-5 max-w-[70ch] text-fg-2">
          The lessons about the box model are ready, and the other modules follow one by one. Every
          module already lists its CSS features and their facts, or you can{' '}
          <Link href="/learn" className={link}>
            search and filter all {features.length} features
          </Link>
          .
        </p>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {modules.map((module) => {
            const count = lessons.filter((lesson) => lesson.module === module.slug).length
            return (
              <li key={module.slug} className="border-t border-line py-3">
                <h3 className="font-medium">
                  <Link
                    href={`/learn/${module.slug}`}
                    className={`${link} inline-flex min-h-8 items-center pointer-coarse:min-h-11`}
                  >
                    {module.title}
                  </Link>
                </h3>
                <p className="text-fg-2">
                  {module.summary}{' '}
                  {count === 0
                    ? 'No lessons yet.'
                    : count === 1
                      ? '1 lesson.'
                      : `${count} lessons.`}
                </p>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
