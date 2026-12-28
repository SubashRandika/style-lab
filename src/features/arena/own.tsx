'use client'

import { beforeAndAfterPath } from '@/content/comparisons/path'
import { componentData, components } from '@/content/components'
import { componentOf } from '@/content/components/path'
import type { Places } from '@/content/curriculum'
import { experimentData } from '@/content/experiments/data'
import { experimentPath } from '@/content/experiments/path'
import { properties } from '@/content/experiments/properties'
import { Arena } from './arena-workspace'
import { NoWork } from './no-work'

type Props = { work: string; savedId?: string; at?: string; places: Record<string, Places> }

const names = { a: 'Before', b: 'After' }

function find(work: string) {
  const id = componentOf(work)
  if (!id) return experimentData(work)
  const component = components.find((one) => one.id === id)
  return component && componentData(component, properties)
}

/** The learner's work beside the original. Loaded only here, because it can be about anything. */
export function OwnComparison({ work, savedId, at, places }: Props) {
  const data = find(work)
  if (!data) return <NoWork />
  const isComponent = componentOf(work) !== undefined
  const title = isComponent ? data.scene.title : (data.experiment.title ?? work)
  const back = experimentPath(work)
  return (
    <Arena
      title={`${title}, before and after`}
      summary="Before starts as the original. After is your own work, and what you change in it here is kept as your work there too."
      data={{ ...data, properties }}
      b={data.experiment.css}
      names={names}
      main="b"
      path={beforeAndAfterPath(work)}
      more={{ label: `Back to ${title}`, path: savedId ? `${back}?saved=${savedId}` : back }}
      places={places}
      savedId={savedId}
      at={at}
    />
  )
}
