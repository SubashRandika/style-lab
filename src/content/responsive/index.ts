import { z } from 'zod'
import { conditionsOf } from '@/engines/css/queries'
import { baseOf } from '../components'
import { checkExamples } from '../examples'
import { exampleSchema } from '../examples/schema'
import type { ExperimentData } from '../experiments/data'
import type { PropertyInfo } from '../experiments/schema'
import { pages as all } from './pages'
import { responsiveKey } from './path'

export const universe = {
  title: 'Responsive Universe',
  summary:
    'Give a page any size, move its breakpoints and fill it with difficult content. See which conditions apply and where a layout breaks.',
}

export const responsiveGroups = [
  { id: 'queries', title: 'Media and container queries' },
  { id: 'fluid', title: 'Sizes that follow the space' },
  { id: 'people', title: 'Images and preferences' },
] as const

/** Like an example of the X-Ray: a question, what to try, and the answer. */
export const responsiveSchema = exampleSchema.omit({ view: true }).extend({
  group: z.enum(responsiveGroups.map(({ id }) => id)),
  /** The size it opens with. */
  size: z.tuple([z.number().int(), z.number().int()]),
})
export type ResponsivePage = z.infer<typeof responsiveSchema>

export const responsivePages: ResponsivePage[] = all

export function responsiveData(page: ResponsivePage, properties: PropertyInfo[]): ExperimentData {
  const { id, title, summary, start, property, html, css } = page
  return {
    experiment: { id: responsiveKey(id), property, summary, scene: id, css, also: [] },
    scene: { id, title, html, base: baseOf(page), target: start },
    properties,
  }
}

export function checkResponsive(
  pages: ResponsivePage[],
  knows: Parameters<typeof checkExamples>[1],
) {
  checkExamples(pages, knows, 'Responsive page')
  for (const { id, group, css } of pages)
    if (group === 'queries' && !conditionsOf(css).some(({ sizes }) => sizes.length > 0))
      throw new Error(`Responsive page ${id}: has no query with a size`)
}
