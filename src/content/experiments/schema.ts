import { z } from 'zod'

// Used while building and in tests. Browser code imports only the types from here.

const text = z.string().trim().min(1)
const property = z.string().regex(/^[a-z-]+$/)
const number = z.number()

/** When a rule applies. The preview engine checks these against the real page. */
const condition = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('computed'),
    property: text,
    is: z.enum(['one-of', 'none-of']),
    values: z.array(text).min(1),
  }),
  z.strictObject({
    type: z.literal('measured'),
    what: z.enum(['free-space', 'padding-and-border', 'room']),
    atMost: number,
  }),
  z.strictObject({
    type: z.literal('found'),
    what: z.enum([
      'empty-percentage',
      'other-shape',
      'no-flex-parent',
      'no-grid-parent',
      'fits',
      'one-line',
      'not-positioned',
    ]),
  }),
])

/** Data, so that the lesson text, the live messages and the tests share one definition. */
export const ruleSchema = z.strictObject({
  id: z.string().regex(/^[a-z-]+$/),
  kind: z.enum(['context', 'potential', 'suggestion']),
  when: condition,
  explain: text,
  fix: z.strictObject({ property, value: text }).optional(),
  /** What this rule cannot detect. */
  limits: text.optional(),
})

const range = { min: number, max: number, step: number }
const unitsFrom = <T extends [string, ...string[]]>(names: T) =>
  z
    .array(
      z.strictObject({
        unit: z.enum(names),
        ...range,
        /** Where the slider starts when this unit is chosen. */
        start: number,
      }),
    )
    .min(1)
const units = unitsFrom(['px', '%', 'rem'])
const options = z
  .array(z.strictObject({ value: text, note: text, recommended: z.boolean().optional() }))
  .min(2)

export const controlSchema = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('choice'),
    options,
  }),
  z.strictObject({ type: z.literal('length'), units, keywords: z.array(text) }),
  z.strictObject({ type: z.literal('sides'), ...range }),
  /** A plain number, with the value the browser uses when it is not set. */
  z.strictObject({ type: z.literal('number'), ...range, initial: number }),
  z.strictObject({ type: z.literal('color') }),
  /** The columns or rows of a grid: whole layouts to choose from, and each track on its own. */
  z.strictObject({
    type: z.literal('tracks'),
    layouts: options.optional(),
    units: unitsFrom(['px', '%', 'rem', 'fr']),
    keywords: z.array(text),
    /** What a new track starts with. */
    added: text,
  }),
  /** The functions of transform, or the parts of translate, rotate and scale. */
  z.strictObject({ type: z.literal('transform') }),
  /** The map of a grid's named areas. */
  z.strictObject({ type: z.literal('areas'), layouts: options.optional() }),
])

export const propertySchema = z.strictObject({
  property,
  control: controlSchema,
  requires: z.array(ruleSchema),
})

export const sceneSchema = z.strictObject({
  id: z.string().regex(/^[a-z-]+$/),
  title: text,
  /** The element whose styles the experiment changes. */
  target: text,
  html: text,
  /** The page around the example. Learners can read it but not change it. */
  base: text,
})

export const experimentSchema = z.strictObject({
  /** Names its address and the work saved with it, so it never changes. */
  id: z.string().regex(/^[a-z-]+$/),
  /** Only for an experiment about more than one property. Otherwise the id is the property. */
  title: text.optional(),
  /** The property with the main control. */
  property,
  summary: text,
  scene: text,
  css: text,
  /** Properties worth changing together with it. */
  also: z.array(property),
  /** Those the experiment makes no sense without, so Explorer mode shows them as well. */
  basics: z.array(property).optional(),
  /** Offered for the main property, in place of its usual values. */
  values: options.optional(),
  /** For an experiment about selectors: those to choose from, for the last rule of its CSS. */
  selectors: options.optional(),
})

export type Rule = z.infer<typeof ruleSchema>
export type Control = z.infer<typeof controlSchema>
export type PropertyInfo = z.infer<typeof propertySchema>
export type Scene = z.infer<typeof sceneSchema>
export type Experiment = z.infer<typeof experimentSchema>
