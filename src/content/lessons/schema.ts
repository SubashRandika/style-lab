import { z } from 'zod'

// Used while building and in tests. Browser code imports only the types from here.

const factId = z.string().regex(/^(property|selector|at-rule|function|type):[\w-]+$/)
const text = z.string().trim().min(1)

/** When a rule applies. Phase 4 checks these against the real page. */
const condition = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('computed'),
    property: text,
    is: z.enum(['one-of', 'none-of']),
    values: z.array(text).min(1),
  }),
  z.strictObject({
    type: z.literal('measured'),
    what: z.literal('free-space'),
    atMost: z.number(),
  }),
])

/** Data, so that the lesson text, the live messages and the tests share one definition. */
export const ruleSchema = z.strictObject({
  id: z.string().regex(/^[a-z-]+$/),
  kind: z.enum([
    'invalid',
    'unsupported',
    'overridden',
    'context',
    'potential',
    'confirmed',
    'suggestion',
  ]),
  when: condition,
  explain: text,
  fix: z.strictObject({ property: text, value: text }).optional(),
  /** What this rule cannot detect. */
  limits: text.optional(),
})

export const sceneSchema = z.strictObject({
  id: z.string().regex(/^[a-z-]+$/),
  title: text,
  /** The element whose styles the lesson changes. */
  target: text,
  html: text,
  css: text,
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
  values: z.array(z.strictObject({ value: text, note: text, recommended: z.boolean().optional() })),
  requires: z.array(ruleSchema),
  related: z.array(z.strictObject({ id: factId, note: text })),
  mistake: text,
  scene: text,
  keywords: z.array(text),
  /** What is finished. All five are needed before the lesson counts as complete. */
  done: z.array(z.enum(steps)),
})

export type Rule = z.infer<typeof ruleSchema>
export type Scene = z.infer<typeof sceneSchema>
export type Lesson = z.infer<typeof lessonSchema>
