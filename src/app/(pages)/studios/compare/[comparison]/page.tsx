import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { comparisonData, comparisons } from '@/content/comparisons'
import { comparisonPath } from '@/content/comparisons/path'
import { linkTo, places } from '@/content/curriculum'
import { properties } from '@/content/experiments/properties'
import { ArenaWorkspace } from '@/features/arena/arena-workspace'

type Props = { params: Promise<{ comparison: string }> }

export const dynamicParams = false

export const generateStaticParams = () => comparisons.map(({ id }) => ({ comparison: id }))

async function find(params: Props['params']) {
  const { comparison } = await params
  return comparisons.find(({ id }) => id === comparison) ?? notFound()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, summary } = await find(params)
  return { title, description: summary }
}

export default async function ComparisonPage({ params }: Props) {
  const comparison = await find(params)
  const { id, title, summary, a, b, why, tries, play, related } = comparison
  return (
    <ArenaWorkspace
      title={title}
      summary={summary}
      data={comparisonData(comparison, properties)}
      b={b.css}
      names={{ a: a.name, b: b.name }}
      path={comparisonPath(id)}
      places={places}
      about={{ why, tries, play, suits: { a: a.suits, b: b.suits }, related: related.map(linkTo) }}
    />
  )
}
