import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { componentData, components, usersOf } from '@/content/components'
import { placesOf } from '@/content/curriculum'
import { properties } from '@/content/experiments/properties'
import { rulesOf } from '@/engines/css/source'
import { StudioWorkspace } from '@/features/studio/studio-workspace'

type Props = { params: Promise<{ component: string }> }

export const dynamicParams = false

export const generateStaticParams = () => components.map(({ id }) => ({ component: id }))

async function find(params: Props['params']) {
  const { component } = await params
  return components.find(({ id }) => id === component) ?? notFound()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, summary } = await find(params)
  return { title, description: summary }
}

export default async function ComponentPage({ params }: Props) {
  const component = await find(params)
  const { id, title, summary, limit, css } = component
  const set = new Set(
    rulesOf(css).flatMap(({ declarations }) => declarations.map(({ property }) => property)),
  )
  return (
    <StudioWorkspace
      id={id}
      title={title}
      summary={limit ? `${summary} ${limit}` : summary}
      data={componentData(component, properties)}
      places={Object.fromEntries(properties.map(({ property }) => [property, placesOf(property)]))}
      users={Object.fromEntries(
        [...set].flatMap((property) =>
          usersOf(property, [component]).map(({ selector }) => [property, selector]),
        ),
      )}
    />
  )
}
