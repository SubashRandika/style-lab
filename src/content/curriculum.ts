import { isComplete } from '@/engines/css/source'
import { factById, facts } from '@/registry'
import { availability, factPath, type Availability, type Kind } from '@/registry/labels'
import { experiments } from './experiments'
import { properties } from './experiments/properties'
import { experimentSchema, propertySchema, sceneSchema } from './experiments/schema'
import { lessons } from './lessons'
import { lessonPath } from './lessons/path'
import { lessonSchema, sections, steps, type Lesson } from './lessons/schema'
import { modules } from './modules'
import { phrases } from './phrases'
import { scenes } from './scenes'

// Joins facts and lessons, and checks every reference between them. Server code and tests only.
// A mistake throws here, so the build fails instead of showing a broken page.

export type Progress = 'none' | 'started' | 'complete'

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

type Input = { lessons: unknown; scenes: unknown; experiments: unknown; properties: unknown }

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
  const controlled = new Set(
    propertySchema
      .array()
      .parse(input.properties)
      .map(({ property }) => property),
  )
  /** Experiments by id, with the selector their CSS has to start with. */
  const tried = new Map<string, string>()
  const moduleSlugs = new Set(modules.map((module) => module.slug))
  const owners = new Map<string, Lesson>()
  const paths = new Set<string>()
  const fail = (message: string): never => {
    throw new Error(`Curriculum: ${message}`)
  }

  for (const fact of facts)
    if (!moduleSlugs.has(fact.module)) fail(`${fact.id} is in unknown module "${fact.module}"`)
  for (const property of controlled)
    if (!factById.has(`property:${property}`)) fail(`there is a control for unknown "${property}"`)
  for (const one of experimentSchema.array().parse(input.experiments)) {
    const { id, title, property, scene, css, also } = one
    if (tried.has(id)) fail(`${id} is the name of two experiments`)
    if (!title && id !== property) fail(`the ${id} experiment needs a title`)
    for (const name of [property, ...also])
      if (!controlled.has(name)) fail(`the ${id} experiment has no control for ${name}`)
    const target = sceneById.get(scene)?.target
    if (!target) fail(`the ${id} experiment uses unknown scene "${scene}"`)
    if (!isComplete(css) || (also.length > 0 && !css.startsWith(`${target} {`)))
      fail(`the ${id} experiment does not start with a complete rule for ${target}`)
    tried.set(id, target!)
  }
  for (const lesson of checked) {
    const path = lessonPath(lesson)
    if (paths.has(path)) fail(`two lessons are at ${path}`)
    paths.add(path)
    if (!moduleSlugs.has(lesson.module)) fail(`${path} is in an unknown module`)
    for (const id of [lesson.experiment, ...(lesson.examples ?? []).map((one) => one.experiment)])
      if (!tried.has(id)) fail(`${path} uses unknown experiment "${id}"`)
    const { comparison, practice, mistakes, advanced = [] } = lesson
    for (const css of [
      comparison?.a,
      comparison?.b,
      practice?.css,
      ...[...mistakes, ...advanced].map((one) => one.css),
    ])
      if (css && (!isComplete(css) || !css.startsWith(`${tried.get(lesson.experiment)} {`)))
        fail(`${path} has CSS that does not start with a complete rule for its target`)
    if (lesson.tier === 'full' && progressOf(lesson) === 'complete')
      for (const section of sections)
        if (!lesson[section]) fail(`${path} counts as complete but has no ${section}`)
    for (const id of [...lesson.facts, ...lesson.related.map((related) => related.id)])
      if (!factById.has(id)) fail(`${path} refers to unknown feature "${id}"`)
    for (const id of lesson.facts) {
      if (owners.has(id)) fail(`${id} has two lessons`)
      owners.set(id, lesson)
    }
  }
  for (const [phrase, ids] of phrases)
    for (const id of ids) if (!factById.has(id)) fail(`"${phrase}" refers to unknown "${id}"`)
  return owners
}

/** The lesson responsible for each feature that has one. */
export const lessonByFact = checkCurriculum({ lessons, scenes, experiments, properties })

export const features: Feature[] = facts.map((fact) => {
  const lesson = lessonByFact.get(fact.id)
  return {
    id: fact.id,
    name: fact.name,
    kind: fact.kind,
    module: fact.module,
    availability: availability(fact),
    progress: progressOf(lesson),
    path: lesson ? lessonPath(lesson) : factPath(fact),
  }
})
