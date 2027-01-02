import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { experimentData } from '@/content/experiments/data'
import { experimentPath } from '@/content/experiments/path'
import { lessons } from '@/content/lessons'
import { factRows } from '@/features/reference/fact-text'
import { Dock } from '@/features/workspace/dock'
import { factOf, partsOf } from '@/features/workspace/lesson/parts'
import { Workspace } from '@/features/workspace/workspace'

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
  return (
    <Workspace
      {...experimentData(lesson.experiment)!}
      title={lesson.title}
      code={lesson.code}
      summary={lesson.summary}
      more={{ label: 'Open in the Lab', path: experimentPath(lesson.experiment) }}
      teaching={partsOf(lesson)}
      facts={factRows(factOf(lesson))}
      dock={<Dock />}
    />
  )
}
