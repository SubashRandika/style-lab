import { comparisons } from '@/content/comparisons'
import { comparisonPath } from '@/content/comparisons/path'
import { componentsWith } from '@/content/components'
import { linkTo } from '@/content/curriculum'
import { examples as answers } from '@/content/examples'
import { examplePath } from '@/content/examples/path'
import { experimentData } from '@/content/experiments/data'
import { experimentPath } from '@/content/experiments/path'
import { lessonLinks, lessons, type Lesson, type LessonLink } from '@/content/lessons'
import { modules } from '@/content/modules'
import { limitedSupport } from '@/features/reference/fact-text'
import { factById } from '@/registry'
import type { Fact } from '@/registry/schema'

export type LessonParts = {
  lesson: Lesson
  /** Where the lesson is in its module. */
  place: { module: string; at: number; of: number }
  related: { name: string; code: boolean; path: string; note: string }[]
  examples: { title: string; path: string; note: string }[]
  /** Comparisons about the same thing. */
  arena: { title: string; path: string }[]
  /** Questions that the X-Ray answers about the same thing. */
  questions: { title: string; path: string }[]
  /** Components that use the property. */
  components: { title: string; path: string }[]
  /** Who has it, for a feature that only some browsers have. */
  support?: string
  /** The lesson after this one in the module. */
  next?: LessonLink
}

const propertyOf = (lesson: Lesson) => experimentData(lesson.experiment)!.experiment.property

/** The fact that a lesson is about. */
export const factOf = (lesson: Lesson): Fact =>
  factById.get(lesson.facts[0] ?? `property:${propertyOf(lesson)}`)!

/**
 * A lesson with everything that belongs to it elsewhere. Only for the server, because it reads all
 * the content. curriculum.ts has checked that everything it refers to exists.
 */
export function partsOf(lesson: Lesson): LessonParts {
  const inModule = lessons.filter(({ module }) => module === lesson.module)
  const next = lessonLinks[lessons.indexOf(lesson) + 1]
  const fact = factOf(lesson)
  return {
    lesson,
    place: {
      module: modules.find(({ slug }) => slug === lesson.module)!.title,
      at: inModule.indexOf(lesson) + 1,
      of: inModule.length,
    },
    related: lesson.related.map(({ id, note }) => ({ ...linkTo(id), note })),
    examples: (lesson.examples ?? []).map(({ experiment: id, note }) => ({
      title: experimentData(id)!.experiment.title ?? id,
      path: experimentPath(id),
      note,
    })),
    arena: comparisons
      .filter(({ related }) => related.includes(`lesson:${lesson.module}/${lesson.slug}`))
      .map(({ id, title }) => ({ title, path: comparisonPath(id) })),
    questions: answers
      .filter(({ related }) => related.some((id) => lesson.facts.includes(id)))
      .map(({ id, title }) => ({ title, path: examplePath(id) })),
    components: lesson.language ? [] : componentsWith(propertyOf(lesson)),
    support: fact.baseline === 'limited' ? limitedSupport(fact) : undefined,
    next: next?.module === lesson.module ? next : undefined,
  }
}
