import { z } from 'zod'
import { measures, type Measure } from '@/engines/diagnostics/goals'

// Used while building and in tests. Browser code imports only the types from here.

const factId = z.string().regex(/^(property|selector|at-rule|function|type):[\w-]+$/)
const lessonId = z.string().regex(/^lesson:[a-z-]+\/[a-z-]+$/)
const text = z.string().trim().min(1)
const measure = z.enum(measures as [Measure, ...Measure[]])

/** Something to read, and CSS that shows it in the preview. */
const shown = z.strictObject({ title: text, text, css: text.optional() })
const goal = z.strictObject({
  what: measure,
  is: z.enum(['exactly', 'at-least', 'at-most']),
  value: z.number(),
  of: z.array(z.string().regex(/^\d+(\.\d+)*$/)).optional(),
})

export const steps = ['lesson', 'controls', 'example', 'visualisation', 'tests'] as const

export const lessonSchema = z.strictObject({
  module: text,
  slug: z.string().regex(/^[a-z-]+$/),
  title: text,
  /** True when the title is CSS code, such as a property name. */
  code: z.boolean(),
  tier: z.enum(['full', 'compact', 'reference']),
  /** Features this lesson is responsible for. None for an idea, such as margins that collapse. */
  facts: z.array(factId),
  summary: text,
  why: text,
  /** Features, or lessons as "lesson:module/name". */
  related: z.array(z.strictObject({ id: factId.or(lessonId), note: text })).min(1),
  mistakes: z.array(shown).min(1),
  // A full lesson needs all of these before it counts as complete. All CSS is for the experiment's scene.
  /**
   * A change to guess the effect of, made to the experiment as it starts. The answer is not here,
   * because the browser gives it.
   */
  predict: z.strictObject({ text, css: text, what: measure, why: text }).optional(),
  /**
   * It is about how CSS is read, not about the property of its experiment. So it shows nothing about
   * that property, but what the browser kept of every line, the stages its value goes through, or
   * which elements the last selector matches.
   */
  language: z.enum(['kept', 'stages', 'matches']).optional(),
  /** Changes to try with one press, for what the controls cannot do. They replace the usual sentence. */
  tries: z.array(shown.required()).min(1).optional(),
  /** Code to read only: what the preview cannot run, such as loading a file. */
  explained: z
    .array(z.strictObject({ title: text, text, code: text, in: z.enum(['css', 'html', 'js']) }))
    .min(1)
    .optional(),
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
  'predict',
  'visual',
  'examples',
  'comparison',
  'advanced',
  'practice',
  'remember',
] as const

export type Lesson = z.infer<typeof lessonSchema>
