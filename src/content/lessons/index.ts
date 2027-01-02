import { alignContent } from './align-content'
import { alignItems } from './align-items'
import { aligningInCells } from './aligning-in-cells'
import { aligningTheGrid } from './aligning-the-grid'
import { aspectRatio } from './aspect-ratio'
import { autoFitAndAutoFill } from './auto-fit-and-auto-fill'
import { autoMargins } from './auto-margins'
import { automaticPlacement } from './automatic-placement'
import { boxLayers } from './box-layers'
import { browserStyles } from './browser-styles'
import { cssom } from './cssom'
import { resets } from './resets'
import { rulesAndDeclarations } from './rules-and-declarations'
import { boxSizing } from './box-sizing'
import { columnsAndRows } from './columns-and-rows'
import { containersAndItems } from './containers-and-items'
import { contentSizedTracks } from './content-sized-tracks'
import { descendantAndChild } from './descendant-and-child'
import { flexBasis } from './flex-basis'
import { flexDirection } from './flex-direction'
import { flexGrow } from './flex-grow'
import { flexLineCount } from './flex-line-count'
import { flexShorthand } from './flex-shorthand'
import { flexShrink } from './flex-shrink'
import { flexWrap } from './flex-wrap'
import { frUnit } from './fr-unit'
import { gap } from './gap'
import { gridContainersAndItems } from './grid-containers-and-items'
import { gridShorthands } from './grid-shorthands'
import { implicitTracks } from './implicit-tracks'
import { interpolateSize } from './interpolate-size'
import { intrinsicSizes } from './intrinsic-sizes'
import { invalidCss } from './invalid-css'
import { justifyContent } from './justify-content'
import { logicalSizes } from './logical-sizes'
import { margin } from './margin'
import { marginCollapsing } from './margin-collapsing'
import { marginTrim } from './margin-trim'
import { minAndMax } from './min-and-max'
import { minimumSize } from './minimum-size'
import { namedAreas } from './named-areas'
import { namedLines } from './named-lines'
import { order } from './order'
import { padding } from './padding'
import { percentages } from './percentages'
import { placingItems } from './placing-items'
import { repeatAndMinmax } from './repeat-and-minmax'
import { subgrid } from './subgrid'
import { valueStages } from './value-stages'
import { whereCssLives } from './where-css-lives'
import { widthAndHeight } from './width-and-height'
import { lessonPath } from './path'
import type { Lesson } from './schema'

export type { Lesson }

/**
 * In the order to learn them. Checked in curriculum.ts, which every page that shows a lesson is
 * built from. Only server code imports them, because all the lessons together are large.
 */
export const lessons: Lesson[] = [
  rulesAndDeclarations,
  invalidCss,
  whereCssLives,
  browserStyles,
  resets,
  valueStages,
  cssom,
  descendantAndChild,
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
  containersAndItems,
  flexDirection,
  justifyContent,
  alignItems,
  gap,
  flexWrap,
  alignContent,
  flexGrow,
  flexShrink,
  flexBasis,
  flexShorthand,
  minimumSize,
  autoMargins,
  order,
  flexLineCount,
  gridContainersAndItems,
  columnsAndRows,
  frUnit,
  repeatAndMinmax,
  autoFitAndAutoFill,
  contentSizedTracks,
  placingItems,
  namedLines,
  namedAreas,
  implicitTracks,
  automaticPlacement,
  aligningInCells,
  aligningTheGrid,
  gridShorthands,
  subgrid,
]

/** Enough to list a lesson and link to it. Small, so browser code receives this. */
export type LessonLink = Pick<Lesson, 'module' | 'title' | 'code'> & { path: string }
export const lessonLinks: LessonLink[] = lessons.map((lesson) => ({
  module: lesson.module,
  title: lesson.title,
  code: lesson.code,
  path: lessonPath(lesson),
}))
