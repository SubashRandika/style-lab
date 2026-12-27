import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { features, lessonByFact } from '@/content/curriculum'
import { experiments } from '@/content/experiments'
import { experimentData } from '@/content/experiments/data'
import { factRows } from '@/features/reference/fact-text'
import { LabWorkspace } from '@/features/workspace/lab-workspace'
import { factById } from '@/registry'

type Props = { params: Promise<{ property: string }> }

export const dynamicParams = false

export const generateStaticParams = () => experiments.map(({ property }) => ({ property }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { property } = await params
  return {
    title: `${property} in the Property Lab`,
    description: experimentData(property)?.experiment.summary,
  }
}

export default async function PropertyLabPage({ params }: Props) {
  const { property } = await params
  const data = experimentData(property) ?? notFound()
  const id = `property:${property}`
  return (
    <LabWorkspace
      {...data}
      title={property}
      code
      summary={data.experiment.summary}
      more={{
        label: lessonByFact.has(id) ? 'Open the lesson' : 'See the facts',
        path: features.find((feature) => feature.id === id)!.path,
      }}
      facts={factRows(factById.get(id)!)}
    />
  )
}
