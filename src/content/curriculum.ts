import { factById, facts } from '@/registry'
import { availability, factPath, type Availability, type Kind } from '@/registry/labels'
import { lessonPath, lessons } from './lessons'
import { lessonSchema, sceneSchema, steps, type Lesson } from './lessons/schema'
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

export function checkCurriculum(input: { lessons: unknown; scenes: unknown }) {
  const checked = lessonSchema.array().parse(input.lessons)
  const sceneIds = new Set(
    sceneSchema
      .array()
      .parse(input.scenes)
      .map((scene) => scene.id),
  )
  const moduleSlugs = new Set(modules.map((module) => module.slug))
  const owners = new Map<string, Lesson>()
  const paths = new Set<string>()
  const fail = (message: string): never => {
    throw new Error(`Curriculum: ${message}`)
  }

  for (const fact of facts)
    if (!moduleSlugs.has(fact.module)) fail(`${fact.id} is in unknown module "${fact.module}"`)
  for (const lesson of checked) {
    const path = lessonPath(lesson)
    if (paths.has(path)) fail(`two lessons are at ${path}`)
    paths.add(path)
    if (!moduleSlugs.has(lesson.module)) fail(`${path} is in an unknown module`)
    if (!sceneIds.has(lesson.scene)) fail(`${path} uses unknown scene "${lesson.scene}"`)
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
export const lessonByFact = checkCurriculum({ lessons, scenes })

export const progressOf = (lesson: Lesson | undefined): Progress =>
  !lesson ? 'none' : steps.every((step) => lesson.done.includes(step)) ? 'complete' : 'started'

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
