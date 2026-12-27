import { z } from 'zod'

// Used while building and in tests. Browser code imports only the types from here.

const factId = z.string().regex(/^(property|selector|at-rule|function|type):[\w-]+$/)
const text = z.string().trim().min(1)

export const steps = ['lesson', 'controls', 'example', 'visualisation', 'tests'] as const

export const lessonSchema = z.strictObject({
  module: text,
  slug: z.string().regex(/^[a-z-]+$/),
  title: text,
  /** True when the title is CSS code, such as a property name. */
  code: z.boolean(),
  tier: z.enum(['full', 'compact', 'reference']),
  /** Features this lesson is responsible for. The first is the main one. */
  facts: z.array(factId).min(1),
  summary: text,
  why: text,
  related: z.array(z.strictObject({ id: factId, note: text })),
  mistake: text,
  /** The property whose experiment it is built around. */
  experiment: text,
  keywords: z.array(text),
  /** What is finished. All five are needed before the lesson counts as complete. */
  done: z.array(z.enum(steps)),
})

export type Lesson = z.infer<typeof lessonSchema>
