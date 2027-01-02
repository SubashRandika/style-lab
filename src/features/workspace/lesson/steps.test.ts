import { describe, expect, it } from 'vitest'
import { lessons } from '@/content/lessons'
import { partsOf, type LessonParts } from './parts'
import { stepsOf, type SectionId } from './steps'

const lesson = (slug: string) => partsOf(lessons.find((one) => one.slug === slug)!)
const all = { predict: true, facts: true, depends: true }
const titles = (parts: LessonParts, options = all) =>
  stepsOf(parts, options).map(({ title }) => title)

/** Written out again from the lesson, so that a section cannot get lost in the code. */
const expected = ({ lesson, ...parts }: LessonParts): SectionId[] => [
  ...(lesson.predict ? (['predict'] as const) : []),
  'see',
  'reason',
  ...(lesson.explained ? (['explained'] as const) : []),
  ...(lesson.language ? [] : (['depends'] as const)),
  ...(parts.examples.length ? (['examples'] as const) : []),
  'related',
  ...(lesson.comparison || parts.arena.length ? (['comparison'] as const) : []),
  ...(lesson.advanced ? (['advanced'] as const) : []),
  ...(!lesson.language || lesson.facts.length ? (['facts'] as const) : []),
  'mistakes',
  ...(lesson.practice ? (['practice'] as const) : []),
  ...(lesson.remember ? (['remember'] as const) : []),
  ...(parts.components.length ? (['components'] as const) : []),
  ...(parts.questions.length ? (['xray'] as const) : []),
  ...(parts.next ? (['next'] as const) : []),
]

describe('the steps of a lesson', () => {
  it('has five in a full lesson, counted', () => {
    expect(titles(lesson('justify-content'))).toEqual([
      '1. Guess',
      '2. Try',
      '3. Why',
      '4. Mistakes',
      '5. Practice',
    ])
  })

  it('counts from the first one that is there', () => {
    expect(titles(lesson('justify-content'), { ...all, predict: false })).toEqual([
      '1. Try',
      '2. Why',
      '3. Mistakes',
      '4. Practice',
    ])
  })

  it.each(['margin-trim', 'interpolate-size', 'flex-line-count'])(
    'ends %s, which has no task, with the mistakes',
    (slug) => {
      const parts = lesson(slug)
      const steps = stepsOf(parts, all)
      expect(steps.map(({ id }) => id)).toEqual(['try', 'why', 'mistakes'])
      const last = steps.at(-1)!.sections
      expect(last).toEqual(expected(parts).slice(expected(parts).indexOf('mistakes')))
    },
  )

  it('leaves out what the page does not have', () => {
    const sections = stepsOf(lesson('box-sizing'), {
      predict: true,
      facts: false,
      depends: false,
    }).flatMap((step) => step.sections)
    expect(sections).not.toContain('facts')
    expect(sections).not.toContain('depends')
  })

  it.each(lessons.map((one) => [`${one.module}/${one.slug}`, one] as const))(
    'has every section of %s once, and no empty step',
    (_, one) => {
      const parts = partsOf(one)
      const steps = stepsOf(parts, all)
      expect(steps.flatMap(({ sections }) => sections)).toEqual(expected(parts))
      for (const step of steps) expect(step.sections).not.toEqual([])
    },
  )
})

it('knows the place of a lesson in its module', () => {
  expect(lesson('justify-content').place).toEqual({ module: 'Flexbox', at: 3, of: 15 })
})
