import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { comparisons } from '@/content/comparisons'
import { comparisonPath } from '@/content/comparisons/path'
import { componentsWith } from '@/content/components'
import { linkTo } from '@/content/curriculum'
import { examples as answers } from '@/content/examples'
import { examplePath } from '@/content/examples/path'
import { experimentData } from '@/content/experiments/data'
import { experimentPath } from '@/content/experiments/path'
import { lessonLinks, lessons } from '@/content/lessons'
import { factRows, limitedSupport } from '@/features/reference/fact-text'
import { Workspace } from '@/features/workspace/workspace'
import { factById } from '@/registry'

type Props = { params: Promise<{ module: string; lesson: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  lessons.map(({ module, slug }) => ({ module, lesson: slug }))

async function find(params: Props['params']) {
  const { module, lesson: slug } = await params
  return lessons.find((lesson) => lesson.module === module && lesson.slug === slug) ?? notFound()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, summary } = await find(params)
  return { title, description: summary }
}

export default async function LessonPage({ params }: Props) {
  const lesson = await find(params)
  // curriculum.ts has checked that every one of these exists.
  const related = lesson.related.map(({ id, note }) => ({ ...linkTo(id), note }))
  const examples = (lesson.examples ?? []).map(({ experiment: id, note }) => ({
    title: experimentData(id)!.experiment.title ?? id,
    path: experimentPath(id),
    note,
  }))
  const next = lessonLinks[lessons.indexOf(lesson) + 1]
  const data = experimentData(lesson.experiment)!
  const fact = factById.get(lesson.facts[0] ?? `property:${data.experiment.property}`)!
  return (
    <Workspace
      {...data}
      title={lesson.title}
      code={lesson.code}
      summary={lesson.summary}
      more={{ label: 'Open it in the Property Lab', path: experimentPath(lesson.experiment) }}
      teaching={{
        lesson,
        related,
        examples,
        arena: comparisons
          .filter(({ related }) => related.includes(`lesson:${lesson.module}/${lesson.slug}`))
          .map(({ id, title }) => ({ title, path: comparisonPath(id) })),
        questions: answers
          .filter(({ related }) => related.some((id) => lesson.facts.includes(id)))
          .map(({ id, title }) => ({ title, path: examplePath(id) })),
        components: componentsWith(data.experiment.property),
        support: fact.baseline === 'limited' ? limitedSupport(fact) : undefined,
        next: next?.module === lesson.module ? next : undefined,
      }}
      facts={factRows(fact)}
    />
  )
}
