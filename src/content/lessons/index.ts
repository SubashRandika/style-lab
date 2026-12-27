import { aspectRatio } from './aspect-ratio'
import { boxLayers } from './box-layers'
import { boxSizing } from './box-sizing'
import { flexGrow } from './flex-grow'
import { interpolateSize } from './interpolate-size'
import { intrinsicSizes } from './intrinsic-sizes'
import { justifyContent } from './justify-content'
import { logicalSizes } from './logical-sizes'
import { margin } from './margin'
import { marginCollapsing } from './margin-collapsing'
import { marginTrim } from './margin-trim'
import { minAndMax } from './min-and-max'
import { padding } from './padding'
import { percentages } from './percentages'
import { widthAndHeight } from './width-and-height'
import { lessonPath } from './path'
import type { Lesson } from './schema'

export type { Lesson }

/**
 * In the order to learn them. Checked in curriculum.ts, which every page that shows a lesson is
 * built from. Only server code imports them, because all the lessons together are large.
 */
export const lessons: Lesson[] = [
  boxLayers,
  widthAndHeight,
  padding,
  margin,
  marginCollapsing,
  boxSizing,
  percentages,
  minAndMax,
  intrinsicSizes,
  aspectRatio,
  logicalSizes,
  marginTrim,
  interpolateSize,
  justifyContent,
  flexGrow,
]

/** Enough to list a lesson and link to it. Small, so browser code receives this. */
export type LessonLink = Pick<Lesson, 'module' | 'title' | 'code'> & { path: string }
export const lessonLinks: LessonLink[] = lessons.map((lesson) => ({
  module: lesson.module,
  title: lesson.title,
  code: lesson.code,
  path: lessonPath(lesson),
}))
