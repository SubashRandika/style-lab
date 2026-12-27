import Link from 'next/link'
import { Page } from '@/components/layout/page'
import { features } from '@/content/curriculum'
import { lessons } from '@/content/lessons'
import { lessonPath } from '@/content/lessons/path'
import { modules, type Module } from '@/content/modules'
import { kinds } from '@/registry/schema'
import { kindLabels } from '@/registry/labels'
import { FeatureList } from './feature-list'

const link = 'text-accent underline underline-offset-4'

export function ModulePage({ module }: { module: Module }) {
  const index = modules.indexOf(module)
  const own = lessons.filter((lesson) => lesson.module === module.slug)
  const taught = features.filter((feature) => feature.module === module.slug)
  const neighbours = [
    ['Previous', modules[index - 1]],
    ['Next', modules[index + 1]],
  ] as const
  return (
    <Page title={module.title} summary={module.summary}>
      <section className="mb-10">
        <h2 className="mb-2 text-section font-semibold">Lessons</h2>
        {own.length === 0 ? (
          <p className="max-w-[70ch] text-fg-2">
            No lessons yet. You can already look up the facts for each feature below.
          </p>
        ) : (
          <ul>
            {own.map((lesson) => (
              <li key={lesson.slug} className="border-t border-line py-3">
                <Link
                  href={lessonPath(lesson)}
                  className={`${link} inline-flex min-h-8 items-center pointer-coarse:min-h-11 ${lesson.code ? 'font-mono' : ''}`}
                >
                  {lesson.title}
                </Link>
                <p className="max-w-[70ch] text-fg-2">{lesson.summary}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
      {kinds.map((kind) => {
        const list = taught.filter((feature) => feature.kind === kind)
        return (
          list.length > 0 && (
            <section key={kind} className="mb-10">
              <h2 className="mb-2 text-section font-semibold">{kindLabels[kind].many}</h2>
              <FeatureList features={list} />
            </section>
          )
        )
      })}
      <nav aria-label="Modules" className="flex justify-between gap-6 border-t border-line pt-5">
        {neighbours.map(([label, neighbour]) => (
          <div key={label}>
            {neighbour && (
              <>
                <span className="block text-fg-2">{label}</span>
                <Link href={`/learn/${neighbour.slug}`} className={link}>
                  {neighbour.title}
                </Link>
              </>
            )}
          </div>
        ))}
      </nav>
    </Page>
  )
}
