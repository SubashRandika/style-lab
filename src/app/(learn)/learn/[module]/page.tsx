import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { modules } from '@/content/modules'
import { ModulePage } from '@/features/curriculum/module-page'

type Props = { params: Promise<{ module: string }> }

export const dynamicParams = false

export const generateStaticParams = () => modules.map(({ slug }) => ({ module: slug }))

async function find(params: Props['params']) {
  const { module: slug } = await params
  return modules.find((module) => module.slug === slug) ?? notFound()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, summary } = await find(params)
  return { title, description: summary }
}

export default async function Page({ params }: Props) {
  return <ModulePage module={await find(params)} />
}
