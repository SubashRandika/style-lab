'use client'

import { beforeAndAfterPath } from '@/content/comparisons/path'
import { componentData, components } from '@/content/components'
import { componentOf } from '@/content/components/path'
import type { Places } from '@/content/curriculum'
import { exampleData, examples } from '@/content/examples'
import { exampleOf } from '@/content/examples/path'
import { experimentData } from '@/content/experiments/data'
import { experimentPath } from '@/content/experiments/path'
import { motionData, motionExamples } from '@/content/motion'
import { motionOf } from '@/content/motion/path'
import { responsiveData, responsivePages } from '@/content/responsive'
import { responsiveOf } from '@/content/responsive/path'
import { properties } from '@/content/experiments/properties'
import { Arena } from './arena-workspace'
import { NoWork } from './no-work'

type Props = { work: string; savedId?: string; at?: string; places: Record<string, Places> }

const names = { a: 'Before', b: 'After' }

function find(work: string) {
  const example = examples.find(({ id }) => id === exampleOf(work))
  if (example) return exampleData(example, properties)
  const page = responsivePages.find(({ id }) => id === responsiveOf(work))
  if (page) return responsiveData(page, properties)
  const movement = motionExamples.find(({ id }) => id === motionOf(work))
  if (movement) return motionData(movement, properties)
  const id = componentOf(work)
  if (!id) return experimentData(work)
  const component = components.find((one) => one.id === id)
  return component && componentData(component, properties)
}

/** The learner's work beside the original. Loaded only here, because it can be about anything. */
export function OwnComparison({ work, savedId, at, places }: Props) {
  const data = find(work)
  if (!data) return <NoWork />
  const hasName = [componentOf, exampleOf, responsiveOf, motionOf].some(
    (of) => of(work) !== undefined,
  )
  const title = hasName ? data.scene.title : (data.experiment.title ?? work)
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
