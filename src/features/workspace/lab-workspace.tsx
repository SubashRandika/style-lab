'use client'

import { useSearchParams } from 'next/navigation'
import { lazy, Suspense } from 'react'
import { readPath } from './read-path'
import { Workspace, type WorkspaceProps } from './workspace'

const ComponentLab = lazy(() =>
  import('./component-lab').then((file) => ({ default: file.ComponentLab })),
)

/** The page is built before the address is known, so it first shows the experiment as it starts. */
export function LabWorkspace(props: WorkspaceProps) {
  return (
    <Suspense fallback={<Workspace {...props} />}>
      <WithAddress {...props} />
    </Suspense>
  )
}

function WithAddress(props: WorkspaceProps) {
  const params = useSearchParams()
  const saved = params.get('saved') ?? undefined
  const component = params.get('component')
  const page = { ...props, savedId: saved }
  if (component)
    return (
      // Not the experiment meanwhile: it would start keeping work that nobody asked for.
      <Suspense>
        <ComponentLab
          key={`${component} ${saved}`}
          page={page}
          component={component}
          at={readPath(params)}
        />
      </Suspense>
    )
  return <Workspace key={saved} {...page} />
}
