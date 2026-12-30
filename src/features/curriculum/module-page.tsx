import Link from 'next/link'
import { Page } from '@/components/layout/page'
import { features } from '@/content/curriculum'
import { lessons } from '@/content/lessons'
import { lessonPath } from '@/content/lessons/path'
import { modules, type Module } from '@/content/modules'
import { kinds } from '@/registry/schema'
import { kindLabels } from '@/registry/labels'
import { FeatureList } from './feature-list'

const link = 'text-fg underline underline-offset-4'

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
      <section aria-labelledby="lessons" className="mb-10">
        <h2 id="lessons" className="mb-2 text-section font-semibold">
          Lessons
        </h2>
        {own.length === 0 ? (
          <p className="max-w-text text-fg-2">
            No lessons yet. You can already look up the facts for each feature below.
          </p>
        ) : (
          <ol>
            {own.map((lesson, index) => (
              <li
                key={lesson.slug}
                className="grid grid-cols-[2.5rem_1fr] border-t border-line py-3"
              >
                <span className="row-span-2 font-display text-section leading-8 font-bold pointer-coarse:leading-11">
                  {index + 1}
                </span>
                <Link
                  href={lessonPath(lesson)}
                  className={`${link} inline-flex min-h-8 items-center justify-self-start text-lesson pointer-coarse:min-h-11 ${lesson.code ? 'font-mono' : ''}`}
                >
                  {lesson.title}
                </Link>
                <p className="max-w-text text-fg-2">{lesson.summary}</p>
              </li>
            ))}
          </ol>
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
