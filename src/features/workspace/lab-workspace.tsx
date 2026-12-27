'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { Workspace, type WorkspaceProps } from './workspace'

/** The page is built before the address is known, so it first shows the experiment as it starts. */
export function LabWorkspace(props: WorkspaceProps) {
  return (
    <Suspense fallback={<Workspace {...props} />}>
      <WithSaved {...props} />
    </Suspense>
  )
}

function WithSaved(props: WorkspaceProps) {
  const id = useSearchParams().get('saved') ?? undefined
  return <Workspace key={id} {...props} savedId={id} />
}
