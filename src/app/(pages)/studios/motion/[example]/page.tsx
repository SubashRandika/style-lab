import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { linkTo, places } from '@/content/curriculum'
import { propertiesOf } from '@/content/examples'
import { properties } from '@/content/experiments/properties'
import { transforms } from '@/content/experiments/transforms'
import { motionData, motionExamples, triggerOf } from '@/content/motion'
import { motionKey } from '@/content/motion/path'
import { MotionWorkspace } from '@/features/motion/motion-workspace'

type Props = { params: Promise<{ example: string }> }

export const dynamicParams = false
export const generateStaticParams = () => motionExamples.map(({ id }) => ({ example: id }))

async function find(params: Props['params']) {
  const { example } = await params
  return motionExamples.find(({ id }) => id === example) ?? notFound()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, summary } = await find(params)
  return { title, description: summary }
}

export default async function MotionExamplePage({ params }: Props) {
  const example = await find(params)
  const { id, title, summary, answer, tries, related } = example
  return (
    <MotionWorkspace
      id={motionKey(id)}
      title={title}
      summary={summary}
      data={motionData(example, [...properties, ...transforms])}
      places={places}
      starts={triggerOf(example)}
      example={{
        view: 'box',
        properties: propertiesOf(example),
        title,
        answer,
        tries,
        related: related.map(linkTo),
      }}
    />
  )
}
