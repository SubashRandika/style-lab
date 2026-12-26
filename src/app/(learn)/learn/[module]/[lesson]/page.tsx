import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { lessons } from '@/content/lessons'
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
  return <Workspace lesson={await find(params)} />
}
