'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense, useMemo } from 'react'
import type { Places } from '@/content/curriculum'
import type { ExperimentData } from '@/content/experiments/data'
import { readPath } from '@/features/workspace/read-path'
import { Workspace } from '@/features/workspace/workspace'
import { StudioInspector } from './inspector'

type Props = {
  id: string
  title: string
  summary: string
  data: ExperimentData
  places: Record<string, Places>
  /** For each property the component sets: the selector of the first rule with it. */
  users: Record<string, string>
}

/** The page is built before the address is known, so it first shows the component as it starts. */
export function StudioWorkspace(props: Props) {
  return (
    <Suspense fallback={<Studio {...props} />}>
      <WithAddress {...props} />
    </Suspense>
  )
}

function WithAddress(props: Props) {
  const params = useSearchParams()
  const property = params.get('property') ?? ''
  const saved = params.get('saved') ?? undefined
  return <Studio key={saved} {...props} savedId={saved} at={readPath(params)} property={property} />
}

function Studio({
  id,
  title,
  summary,
  data,
  places,
  users,
  savedId,
  at,
  property,
}: Props & { savedId?: string; at?: string; property?: string }) {
  const start = property && Object.hasOwn(users, property) ? users[property] : undefined
  const scene = useMemo(
    () => (start ? { ...data.scene, target: start } : data.scene),
    [data, start],
  )
  return (
    <Workspace
      {...data}
      scene={scene}
      title={title}
      code={false}
      summary={summary}
      more={{ label: 'All components', path: '/studios/components' }}
      facts={[]}
      savedId={savedId}
      component={{ at }}
      inspector={
        <StudioInspector
          address={`component=${id}${savedId ? `&saved=${encodeURIComponent(savedId)}` : ''}`}
          places={places}
          first={property && Object.hasOwn(places, property) ? property : undefined}
        />
      }
    />
  )
}
