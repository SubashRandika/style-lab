import { justifyContent } from './justify-content'

/** Text for one lesson. Phase 3 replaces the facts with generated registry data. */
export type Lesson = {
  module: string
  slug: string
  title: string
  /** True when the title is CSS code, such as a property name. */
  code: boolean
  summary: string
  why: string
  values: { value: string; note: string; recommended?: boolean }[]
  worksWith: { name: string; note: string }[]
  facts: { name: string; value: string }[]
  mistake: string
  css: string
  html: string
  keywords: string[]
}

export const lessons: Lesson[] = [justifyContent]

export const lessonPath = (lesson: Lesson) => `/learn/${lesson.module}/${lesson.slug}`
