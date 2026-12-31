import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { linkTo, places } from '@/content/curriculum'
import { exampleData, examples, propertiesOf, viewOf } from '@/content/examples'
import { exampleKey } from '@/content/examples/path'
import { properties } from '@/content/experiments/properties'
import { StudioWorkspace } from '@/features/studio/studio-workspace'

type Props = { params: Promise<{ example: string }> }

export const dynamicParams = false

export const generateStaticParams = () => examples.map(({ id }) => ({ example: id }))

async function find(params: Props['params']) {
  const { example } = await params
  return examples.find(({ id }) => id === example) ?? notFound()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, summary } = await find(params)
  return { title, description: summary }
}

export default async function ExamplePage({ params }: Props) {
  const example = await find(params)
  const { id, title, summary, answer, tries, related } = example
  return (
    <StudioWorkspace
      id={exampleKey(id)}
      title={title}
      summary={summary}
      data={exampleData(example, properties)}
      places={places}
      example={{
        view: viewOf(example),
        properties: propertiesOf(example),
        title,
        answer,
        tries,
        related: related.map(linkTo),
      }}
    />
  )
}
