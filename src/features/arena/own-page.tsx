'use client'

import { useSearchParams } from 'next/navigation'
import { lazy, Suspense } from 'react'
import type { Places } from '@/content/curriculum'
import { readPath } from '@/features/workspace/read-path'
import { NoWork } from './no-work'

const OwnComparison = lazy(() => import('./own').then((file) => ({ default: file.OwnComparison })))

export function OwnPage({ places }: { places: Record<string, Places> }) {
  const params = useSearchParams()
  const work = params.get('of')
  const saved = params.get('saved') ?? undefined
  if (!work) return <NoWork />
  return (
    <Suspense>
      <OwnComparison
        key={`${work} ${saved}`}
        work={work}
        savedId={saved}
        at={readPath(params)}
        places={places}
      />
    </Suspense>
  )
}
