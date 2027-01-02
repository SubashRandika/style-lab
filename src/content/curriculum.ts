import { pickedWith } from '@/engines/css/picking'
import { isComplete } from '@/engines/css/source'
import { factById, facts } from '@/registry'
import { availability, factPath, type Availability, type Kind } from '@/registry/labels'
import { checkComparisons, comparisons } from './comparisons'
import { comparisonSchema } from './comparisons/schema'
import { checkComponents, components } from './components'
import { componentSchema } from './components/schema'
import { checkExamples, checkViews, examples } from './examples'
import { exampleSchema } from './examples/schema'
import { experiments } from './experiments'
import { properties } from './experiments/properties'
import { experimentSchema, propertySchema, sceneSchema } from './experiments/schema'
import { lessons } from './lessons'
import { lessonPath } from './lessons/path'
import { lessonSchema, sections, steps, type Lesson } from './lessons/schema'
import { modules, type Module } from './modules'
import { notes, type Note } from './notes'
import { withValues } from './experiments/data'
import { experimentPath } from './experiments/path'
import { phrases } from './phrases'
import { scenes } from './scenes'
import { checkMotion, motionExamples, motionSchema } from './motion'
import { transforms } from './experiments/transforms'
import { checkResponsive, responsivePages, responsiveSchema } from './responsive'

// Joins facts and lessons, and checks every reference between them. Server code and tests only.
// A mistake throws here, so the build fails instead of showing a broken page.

/** A note says what to use instead, and there is no lesson. */
export type Progress = 'none' | 'note' | 'started' | 'complete'

/** What lists need to know about a feature. Small enough to send all of them to the browser. */
export type Feature = {
  id: string
  name: string
  kind: Kind
  module: string
  availability: Availability
  progress: Progress
  /** The lesson if there is one, otherwise the facts page. */
  path: string
}

type Input = {
  lessons: unknown
  scenes: unknown
  experiments: unknown
  properties: unknown
  notes: Note[]
  phrases: typeof phrases
}

export const progressOf = (lesson: Lesson | undefined): Progress =>
  !lesson ? 'none' : steps.every((step) => lesson.done.includes(step)) ? 'complete' : 'started'

export function checkCurriculum(input: Input) {
  const checked = lessonSchema.array().parse(input.lessons)
  const sceneById = new Map(
    sceneSchema
      .array()
      .parse(input.scenes)
      .map((scene) => [scene.id, scene]),
  )
  const controlled = new Map(
    propertySchema
      .array()
      .parse(input.properties)
      .map(({ property, control }) => [property, control]),
  )
  /** Experiments by id, with the selector their CSS has to start with. */
  const tried = new Map<string, string>()
  /** Those about selectors. */
  const picking = new Set<string>()
  const moduleSlugs = new Set(modules.map((module) => module.slug))
  const owners = new Map<string, Lesson>()
  const paths = new Set<string>(checked.map(lessonPath))
  const noted = new Set(input.notes.map(({ id }) => id))
  const fail = (message: string): never => {
    throw new Error(`Curriculum: ${message}`)
  }

  for (const fact of facts)
    if (!moduleSlugs.has(fact.module)) fail(`${fact.id} is in unknown module "${fact.module}"`)
  for (const property of controlled.keys())
    if (!factById.has(`property:${property}`)) fail(`there is a control for unknown "${property}"`)
  for (const one of experimentSchema.array().parse(input.experiments)) {
    const { id, title, property, scene, css, also } = one
    if (tried.has(id)) fail(`${id} is the name of two experiments`)
    if (!title && id !== property) fail(`the ${id} experiment needs a title`)
    for (const name of [property, ...also])
      if (!controlled.has(name)) fail(`the ${id} experiment has no control for ${name}`)
    for (const name of one.basics ?? [])
      if (!also.includes(name)) fail(`the ${id} experiment does not list ${name} in also`)
    withValues(controlled.get(property)!, one.values)
    const target = sceneById.get(scene)?.target
    if (!target) fail(`the ${id} experiment uses unknown scene "${scene}"`)
    if (!isComplete(css) || (also.length > 0 && !css.startsWith(`${target} {`)))
      fail(`the ${id} experiment does not start with a complete rule for ${target}`)
    if (one.selectors && !one.selectors.some(({ value }) => value === pickedWith(css)?.at(-1)))
      fail(`the ${id} experiment does not offer the selector it starts with`)
    if (one.selectors) picking.add(id)
    tried.set(id, target!)
  }
  if (paths.size < checked.length) fail('two lessons have the same address')
  for (const lesson of checked) {
    const path = lessonPath(lesson)
    if (!moduleSlugs.has(lesson.module)) fail(`${path} is in an unknown module`)
    for (const id of [lesson.experiment, ...(lesson.examples ?? []).map((one) => one.experiment)])
      if (!tried.has(id)) fail(`${path} uses unknown experiment "${id}"`)
    if (picking.has(lesson.experiment) !== (lesson.language === 'matches'))
      fail(`${path} and its experiment do not agree on being about selectors`)
    const { predict, comparison, practice, mistakes, advanced = [], tries = [] } = lesson
    for (const css of [
      predict?.css,
      comparison?.a,
      comparison?.b,
      practice?.css,
      ...[...tries, ...mistakes, ...advanced].map((one) => one.css),
    ])
      if (css && (!isComplete(css) || !css.startsWith(`${tried.get(lesson.experiment)} {`)))
        fail(`${path} has CSS that does not start with a complete rule for its target`)
    if (lesson.tier === 'full' && progressOf(lesson) === 'complete')
      for (const section of sections)
        if (!lesson[section]) fail(`${path} counts as complete but has no ${section}`)
    for (const id of [...lesson.facts, ...lesson.related.map((related) => related.id)])
      if (!factById.has(id) && !paths.has(id.replace('lesson:', '/learn/')))
        fail(`${path} refers to unknown feature "${id}"`)
    for (const id of lesson.facts) {
      if (owners.has(id)) fail(`${id} has two lessons`)
      if (noted.has(id)) fail(`${id} has a lesson and a note`)
      owners.set(id, lesson)
    }
  }
  for (const { id, instead } of input.notes)
    for (const one of [id, ...instead])
      if (!factById.has(one)) fail(`a note refers to unknown feature "${one}"`)
  for (const [phrase, ids] of input.phrases)
    for (const id of ids)
      if (!factById.has(id) && !paths.has(id.replace('lesson:', '/learn/')))
        fail(`"${phrase}" refers to unknown "${id}"`)
  return owners
}

/** The lesson responsible for each feature that has one. */
export const lessonByFact = checkCurriculum({
  lessons,
  scenes,
  experiments,
  properties: [...properties, ...transforms],
  notes,
  phrases,
})
checkComponents(componentSchema.array().parse(components))
const knows = {
  property: (name: string) => properties.some(({ property }) => property === name),
  feature: (id: string) =>
    factById.has(id) || lessons.some((one) => id === `lesson:${one.module}/${one.slug}`),
}
checkComparisons(comparisonSchema.array().parse(comparisons), knows)
checkExamples(exampleSchema.array().parse(examples), knows)
checkViews(examples)
checkResponsive(responsiveSchema.array().parse(responsivePages), knows)
checkMotion(motionSchema.array().parse(motionExamples), {
  ...knows,
  property: (name) => knows.property(name) || transforms.some(({ property }) => property === name),
})
export const noteByFact = new Map(notes.map((note) => [note.id, note]))

export const features: Feature[] = facts.map((fact) => {
  const lesson = lessonByFact.get(fact.id)
  return {
    id: fact.id,
    name: fact.name,
    kind: fact.kind,
    module: fact.module,
    availability: availability(fact),
    progress: noteByFact.has(fact.id) ? 'note' : progressOf(lesson),
    path: lesson ? lessonPath(lesson) : factPath(fact),
  }
})

/** Topics you can learn now, with their number of lessons, and those that only list facts so far. */
export function modulesByLessons(): {
  ready: { module: Module; count: number }[]
  later: Module[]
} {
  const all = modules.map((module) => ({
    module,
    count: lessons.filter((lesson) => lesson.module === module.slug).length,
  }))
  return {
    ready: all.filter(({ count }) => count > 0),
    later: all.filter(({ count }) => count === 0).map(({ module }) => module),
  }
}

/** Where a property with a control can be tried and where it is explained. */
export const placesOf = (property: string) => {
  const lab =
    experiments.find(({ id }) => id === property) ??
    experiments.find((one) => one.property === property)
  const { path, progress } = features.find(({ id }) => id === `property:${property}`)!
  return {
    lab: lab && experimentPath(lab.id),
    about: { path, label: progress === 'none' || progress === 'note' ? 'Facts' : 'Lesson' },
  }
}
export type Places = ReturnType<typeof placesOf>
export const places = Object.fromEntries(
  [...properties, ...transforms].map(({ property }) => [property, placesOf(property)]),
)

/** Where something a lesson is related to can be found. checkCurriculum knows that it exists. */
export function linkTo(id: string) {
  const lesson = lessons.find((one) => id === `lesson:${one.module}/${one.slug}`)
  if (lesson) return { name: lesson.title, code: lesson.code, path: lessonPath(lesson) }
  const { name, path } = features.find((feature) => feature.id === id)!
  return { name, code: true, path }
}
