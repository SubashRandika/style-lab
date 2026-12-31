import type { View } from '@/engines/preview/messages'
import { isComplete, rulesOf } from '@/engines/css/source'
import { baseOf } from '../components'
import type { ExperimentData } from '../experiments/data'
import type { PropertyInfo } from '../experiments/schema'
import { layers } from './layers'
import { layout } from './layout'
import { exampleKey } from './path'
import { views, type Example } from './schema'

export const gallery = {
  title: 'CSS X-Ray',
  summary:
    'See what a page hides: boxes, tracks, layers, and the rules that win. Each example answers one question that people often have.',
}

export const examples: Example[] = [...layout, ...layers]

/** The preview has one view for flex and grid, because an element is in one of them at most. */
export const viewOf = ({ view }: Pick<Example, 'view'>): View =>
  view === 'flex' || view === 'grid' ? 'items' : view

/** What somebody needs for its steps. */
export const propertiesOf = ({ property, tries }: Pick<Example, 'property' | 'tries'>) => [
  ...new Set([property, ...tries.flatMap((one) => one.property ?? [])]),
]

/** An example as something the workspace can show. */
export function exampleData(example: Example, properties: PropertyInfo[]): ExperimentData {
  const { id, title, summary, start, property, html, css } = example
  return {
    experiment: { id: exampleKey(id), property, summary, scene: id, css, also: [] },
    scene: { id, title, html, base: baseOf(example), target: start },
    properties,
  }
}

export function checkExamples(
  all: Omit<Example, 'view'>[],
  knows: { property: (name: string) => boolean; feature: (id: string) => boolean },
  what = 'X-Ray example',
) {
  const ids = new Set<string>()
  for (const { id, html, css, start, property, tries, related } of all) {
    const fail = (message: string) => {
      throw new Error(`${what} ${id}: ${message}`)
    }
    if (ids.has(id)) fail('has the same name as another one')
    ids.add(id)
    if (!isComplete(css)) fail('has CSS with an open bracket')
    if (!rulesOf(css).some(({ selector }) => selector === start)) fail(`has no rule for ${start}`)
    for (const name of [start, ...tries.flatMap(({ on }) => on ?? [])])
      if (!new RegExp(`class="([^"]* )?${name.slice(1)}[" ]`).test(html))
        fail(`has no element ${name}`)
    for (const one of propertiesOf({ property, tries }))
      if (!knows.property(one)) fail(`has no control for ${one}`)
    for (const one of related) if (!knows.feature(one)) fail(`refers to unknown "${one}"`)
  }
}

export function checkViews(all: Example[]) {
  for (const name of Object.keys(views))
    if (!all.some(({ view }) => view === name)) throw new Error(`No X-Ray example shows ${name}`)
}
