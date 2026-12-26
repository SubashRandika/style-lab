import type { Metadata } from 'next'
import { Suspense } from 'react'
import { features } from '@/content/curriculum'
import { modules } from '@/content/modules'
import { Explorer, ExplorerView } from '@/features/curriculum/explorer'
import { readFilters } from '@/features/curriculum/filters'

export const metadata: Metadata = {
  title: 'Curriculum',
  description: 'Every CSS feature, the module that covers it, and whether it has a lesson yet.',
}

export default function CurriculumPage() {
  const data = { features, modules }
  const none = readFilters(new URLSearchParams(), modules)
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="mb-2 text-title font-semibold">Curriculum</h1>
      <p className="mb-6 max-w-[70ch] text-lesson text-fg-2">{metadata.description}</p>
      <Suspense fallback={<ExplorerView {...data} filters={none} />}>
        <Explorer {...data} />
      </Suspense>
    </div>
  )
}
