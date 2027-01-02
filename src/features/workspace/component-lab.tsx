'use client'

import { componentData, components } from '@/content/components'
import { componentPath } from '@/content/components/path'
import { properties } from '@/content/experiments/properties'
import { Workspace, type WorkspaceProps } from './workspace'

type Props = { page: WorkspaceProps; component: string; at?: string }

/** One property in the Lab, tried on a component from the Studio. Loaded only for that. */
export function ComponentLab({ page, component: id, at }: Props) {
  const component = components.find((one) => one.id === id)
  if (!component) return <Workspace {...page} />
  const names = page.properties.map(({ property }) => property)
  // The usual controls. The page's own ones can offer values that only fit its own example.
  const infos = names.map((name) => properties.find(({ property }) => property === name)!)
  const saved = page.savedId ? `&saved=${encodeURIComponent(page.savedId)}` : ''
  return (
    <Workspace
      {...componentData(component, infos, names[0])}
      title={names[0]!}
      code
      summary={`Tried on a component from the Real-World Studio: ${component.title}.`}
      more={{
        label: `Back to ${component.title}`,
        path: `${componentPath(id)}?property=${names[0]}${saved}`,
      }}
      facts={page.facts}
      savedId={page.savedId}
      component={{ at }}
      dock={page.dock}
    />
  )
}
