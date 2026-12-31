import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { componentData, components } from '@/content/components'
import { linkTo, places } from '@/content/curriculum'
import { propertiesOf } from '@/content/examples'
import { properties } from '@/content/experiments/properties'
import { responsiveData, responsivePages } from '@/content/responsive'
import { responsiveKey } from '@/content/responsive/path'
import { ResponsiveWorkspace } from '@/features/responsive/responsive-workspace'

type Props = { params: Promise<{ page: string }> }

export const dynamicParams = false

const COMPONENT = 'component-'
export const generateStaticParams = () => [
  ...responsivePages.map(({ id }) => ({ page: id })),
  ...components.map(({ id }) => ({ page: COMPONENT + id })),
]

async function find(params: Props['params']) {
  const { page: name } = await params
  const page = responsivePages.find(({ id }) => id === name)
  const component = components.find(({ id }) => COMPONENT + id === name)
  return { page, component, about: page ?? component ?? notFound() }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page, about } = await find(params)
  return {
    title: page ? about.title : `${about.title} at any size`,
    description: about.summary,
  }
}

export default async function ResponsivePage({ params }: Props) {
  const { page, component } = await find(params)
  if (component)
    return (
      <ResponsiveWorkspace
        id={component.id}
        title={component.title}
        summary={component.summary}
        data={componentData(component, properties)}
        places={places}
        start={{ width: 390, height: 844 }}
      />
    )
  const { id, title, summary, answer, tries, related, size } = page!
  return (
    <ResponsiveWorkspace
      id={responsiveKey(id)}
      title={title}
      summary={summary}
      data={responsiveData(page!, properties)}
      places={places}
      start={{ width: size[0], height: size[1] }}
      example={{
        view: 'responsive',
        properties: propertiesOf(page!),
        title,
        answer,
        tries,
        related: related.map(linkTo),
      }}
    />
  )
}
