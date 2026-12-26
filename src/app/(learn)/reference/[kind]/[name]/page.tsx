import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { FactPage } from '@/features/reference/fact-page'
import { factById, facts } from '@/registry'
import { kindLabels } from '@/registry/labels'

type Props = { params: Promise<{ kind: string; name: string }> }

export const dynamicParams = false

export const generateStaticParams = () => facts.map(({ kind, key }) => ({ kind, name: key }))

async function find(params: Props['params']) {
  const { kind, name } = await params
  return factById.get(`${kind}:${name}`) ?? notFound()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind, name } = await find(params)
  return {
    title: name,
    description: `${kindLabels[kind].one}: syntax, browser support and where to learn it.`,
  }
}

export default async function Page({ params }: Props) {
  return <FactPage fact={await find(params)} />
}
