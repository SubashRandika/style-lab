import { z } from 'zod'

// Used while building and in tests. Browser code imports only the types from here.

const factId = z.string().regex(/^(property|selector|at-rule|function|type):[\w-]+$/)
const text = z.string().trim().min(1)

/** Something to read, and CSS that shows it in the preview. */
const shown = z.strictObject({ title: text, text, css: text.optional() })
const goal = z.strictObject({
  what: z.enum(['width', 'height', 'padding', 'border']),
  is: z.enum(['exactly', 'at-least', 'at-most']),
  value: z.number(),
})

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
  mistakes: z.array(shown).min(1),
  // A full lesson needs all of these before it counts as complete. All CSS is for the experiment's scene.
  /** What to look at in the preview. */
  visual: text.optional(),
  /** Experiments with a component from real pages. */
  examples: z.array(z.strictObject({ experiment: text, note: text })).optional(),
  comparison: z.strictObject({ text, a: text, b: text }).optional(),
  advanced: z.array(shown).optional(),
  practice: z
    .strictObject({ task: text, css: text, goals: z.array(goal).min(1), hint: text })
    .optional(),
  remember: z.array(text).optional(),
  /** The id of the experiment it is built around. */
  experiment: text,
  keywords: z.array(text),
  /** What is finished. All five are needed before the lesson counts as complete. */
  done: z.array(z.enum(steps)),
})

/** The sections of a full lesson that are not in every lesson. */
export const sections = [
  'visual',
  'examples',
  'comparison',
  'advanced',
  'practice',
  'remember',
] as const

export type Lesson = z.infer<typeof lessonSchema>
