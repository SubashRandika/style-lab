import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { features } from '@/content/curriculum'
import { experimentData } from '@/content/experiments/data'
import { experimentPath } from '@/content/experiments/path'
import { lessons } from '@/content/lessons'
import { factRows } from '@/features/reference/fact-text'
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
  const related = lesson.related.map(({ id, note }) => {
    const { name, path } = features.find((feature) => feature.id === id)!
    return { name, path, note }
  })
  const examples = (lesson.examples ?? []).map(({ experiment: id, note }) => ({
    title: experimentData(id)!.experiment.title ?? id,
    path: experimentPath(id),
    note,
  }))
  return (
    <Workspace
      {...experimentData(lesson.experiment)!}
      title={lesson.title}
      code={lesson.code}
      summary={lesson.summary}
      more={{ label: 'Open it in the Property Lab', path: experimentPath(lesson.experiment) }}
      teaching={{ lesson, related, examples }}
      facts={factRows(factById.get(lesson.facts[0]!)!)}
    />
  )
}
