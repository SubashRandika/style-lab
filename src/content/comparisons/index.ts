import { isComplete } from '@/engines/css/source'
import { baseOf } from '../components'
import type { ExperimentData } from '../experiments/data'
import type { PropertyInfo } from '../experiments/schema'
import { boxes } from './boxes'
import { layout } from './layout'
import { more } from './more'
import { comparisonKey, OWN } from './path'
import { kinds, type Comparison } from './schema'

export const arena = {
  title: 'Comparison Arena',
  summary:
    'Two approaches side by side, on the same page and at the same size. See what the browser does differently, and when each one suits.',
}

export const comparisons: Comparison[] = [...layout, ...boxes, ...more]

export const pageOf = ({ look, wide }: Pick<Comparison, 'look' | 'wide'>) =>
  `${baseOf({ wide })}\n\n${look}`

/** Side A as something the workspace can show. Side B has the same page and only other CSS. */
export function comparisonData(
  { id, title, summary, start, html, look, wide, tries, a }: Comparison,
  properties: PropertyInfo[],
): ExperimentData {
  return {
    experiment: {
      id: comparisonKey(id),
      property: tries[0]?.property ?? 'display',
      summary,
      scene: id,
      css: a.css,
      also: [],
    },
    scene: { id, title, html, base: pageOf({ look, wide }), target: start },
    properties,
  }
}

export function checkComparisons(
  all: Comparison[],
  knows: { property: (name: string) => boolean; feature: (id: string) => boolean },
) {
  const ids = new Set<string>([OWN])
  for (const { id, html, start, tries, related, play, a, b, look } of all) {
    const fail = (message: string) => {
      throw new Error(`Comparison ${id}: ${message}`)
    }
    if (ids.has(id)) fail('has a name that is taken')
    ids.add(id)
    for (const css of [a.css, b.css, look])
      if (!isComplete(css)) fail('has CSS with an open bracket')
    for (const name of [start, ...tries.map(({ on }) => on), ...(play ? [play] : [])])
      if (!new RegExp(`class="([^"]* )?${name.slice(1)}[" ]`).test(html))
        fail(`has no element ${name}`)
    for (const { property } of tries)
      if (!knows.property(property)) fail(`has no control for ${property}`)
    for (const one of related) if (!knows.feature(one)) fail(`refers to unknown "${one}"`)
  }
  for (const { id } of kinds)
    if (!all.some(({ kind }) => kind === id)) throw new Error(`No comparison is about ${id}`)
}
