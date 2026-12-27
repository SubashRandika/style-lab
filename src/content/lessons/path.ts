import type { Lesson } from './schema'

/** Apart from the lessons, so that a link to one does not load them all. */
export const lessonPath = ({ module, slug }: Pick<Lesson, 'module' | 'slug'>) =>
  `/learn/${module}/${slug}`
