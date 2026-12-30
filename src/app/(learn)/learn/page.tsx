import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Page } from '@/components/layout/page'
import { features } from '@/content/curriculum'
import { modules } from '@/content/modules'
import { Explorer, ExplorerView } from '@/features/curriculum/explorer'
import { readFilters } from '@/features/curriculum/filters'
import { ReadyTopics } from '@/features/curriculum/ready-topics'

const summary = 'Every CSS feature, the module that covers it, and whether it has a lesson yet.'

export const metadata: Metadata = { title: 'Curriculum', description: summary }

export default function CurriculumPage() {
  const data = { features, modules }
  const none = readFilters(new URLSearchParams(), modules)
  return (
    <Page title="Curriculum" summary={summary}>
      <ReadyTopics />
      <h2 className="mt-12 mb-4 text-section font-bold">All CSS features</h2>
      <Suspense fallback={<ExplorerView {...data} filters={none} />}>
        <Explorer {...data} />
      </Suspense>
    </Page>
  )
}
