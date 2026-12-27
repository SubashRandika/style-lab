import { boxSizing } from './box-sizing'
import { justifyContent } from './justify-content'
import type { Lesson } from './schema'

export type { Lesson }

/** Checked in curriculum.ts, which every page that shows a lesson is built from. */
export const lessons: Lesson[] = [justifyContent, boxSizing]

export const lessonPath = ({ module, slug }: Pick<Lesson, 'module' | 'slug'>) =>
  `/learn/${module}/${slug}`
