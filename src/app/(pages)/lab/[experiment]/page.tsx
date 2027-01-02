import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { features, lessonByFact } from '@/content/curriculum'
import { experiments } from '@/content/experiments'
import { experimentData } from '@/content/experiments/data'
import { lessons } from '@/content/lessons'
import { lessonPath } from '@/content/lessons/path'
import { factRows } from '@/features/reference/fact-text'
import { LabWorkspace } from '@/features/workspace/lab-workspace'
import { factById } from '@/registry'

type Props = { params: Promise<{ experiment: string }> }

export const dynamicParams = false

export const generateStaticParams = () => experiments.map(({ id }) => ({ experiment: id }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { experiment } = experimentData((await params).experiment)!
  const { id, title, summary } = experiment
  return { title: title ?? `${id} in the Property Lab`, description: summary }
}

export default async function ExperimentPage({ params }: Props) {
  const data = experimentData((await params).experiment) ?? notFound()
  const { id, title, property, summary, selectors } = data.experiment
  const fact = `property:${property}`
  const lesson =
    lessons.find((one) => one.experiment === id) ??
    // Its property is only there to show what a selector picks, so that is not what to read about.
    (selectors &&
      lessons.find((one) => one.examples?.some(({ experiment }) => experiment === id))) ??
    lessonByFact.get(fact)
  return (
    <LabWorkspace
      {...data}
      title={title ?? id}
      code={!title}
      summary={summary}
      more={
        lesson
          ? { label: 'Open the lesson', path: lessonPath(lesson) }
          : { label: 'See the facts', path: features.find((one) => one.id === fact)!.path }
      }
      facts={factRows(factById.get(fact)!)}
    />
  )
}
