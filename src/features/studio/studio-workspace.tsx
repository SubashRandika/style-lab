'use client'

import { useSearchParams } from 'next/navigation'
import { lazy, Suspense, useMemo, type ReactNode } from 'react'
import type { Places } from '@/content/curriculum'
import type { ExperimentData } from '@/content/experiments/data'
import { lenses, type View } from '@/engines/preview/messages'
import type { Stage } from '@/features/workspace/context'
import { readPath } from '@/features/workspace/read-path'
import { Workspace } from '@/features/workspace/workspace'
import { AboutExample, type About } from './about-example'

// It shows nothing before the first measurement, so its controls load after the first paint.
const StudioInspector = lazy(() =>
  import('./inspector').then((file) => ({ default: file.StudioInspector })),
)

export type StudioProps = {
  id: string
  title: string
  summary: string
  data: ExperimentData
  places: Record<string, Places>
  /** For each property the component sets: the selector of the first rule with it. */
  users?: Record<string, string>
  /** Only for an example of the X-Ray. */
  example?: About & { view: View; properties: string[] }
  /** What the Responsive Universe and the Motion Studio add. */
  universe?: {
    more: { label: string; path: string }
    stage: Stage
    bar?: ReactNode
    dock: ReactNode
    panel: ReactNode
  }
}
type Props = StudioProps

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
  const show = [...lenses, 'box' as const].find((view) => view === params.get('show'))
  const saved = params.get('saved') ?? undefined
  return (
    <Studio
      key={saved}
      {...props}
      savedId={saved}
      at={readPath(params)}
      property={property}
      show={show}
    />
  )
}

function Studio({
  id,
  title,
  summary,
  data,
  places,
  users = {},
  example,
  universe,
  savedId,
  at,
  property,
  show = example?.view,
}: Props & { savedId?: string; at?: string; property?: string; show?: View }) {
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
      more={
        universe
          ? universe.more
          : example
            ? { label: 'All examples', path: '/studios/x-ray' }
            : { label: 'All components', path: '/studios/components' }
      }
      facts={[]}
      savedId={savedId}
      component={{ at }}
      show={show}
      stage={universe?.stage}
      bar={universe?.bar}
      dock={universe?.dock}
      focus={property || (example ? data.experiment.property : 'color')}
      inspector={
        <Suspense>
          <StudioInspector
            address={
              example
                ? undefined
                : `component=${id}${savedId ? `&saved=${encodeURIComponent(savedId)}` : ''}`
            }
            places={places}
            first={
              example
                ? example.properties
                : property && Object.hasOwn(places, property)
                  ? [property]
                  : []
            }
            before={example && <AboutExample {...example} />}
            panel={universe?.panel}
          />
        </Suspense>
      }
    />
  )
}
