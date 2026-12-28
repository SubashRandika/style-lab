import { z } from 'zod'

// Used while building and in tests. Browser code imports only the types from here.

const text = z.string().trim().min(1)
const selector = z.string().regex(/^\.[a-z-]+$/)

/** The views of the X-Ray, and what the gallery calls the examples of each. */
export const views = {
  box: 'layout',
  flex: 'layout',
  grid: 'layout',
  position: 'layers',
  stacking: 'layers',
  cascade: 'rules',
  overflow: 'layout',
  responsive: 'rules',
} as const
export const groups = [
  { id: 'layout', title: 'Size and space' },
  { id: 'layers', title: 'Position and layers' },
  { id: 'rules', title: 'Rules and conditions' },
] as const

export const exampleSchema = z.strictObject({
  /** Names its address and the work saved with it, so it never changes. */
  id: z.string().regex(/^[a-z-]+$/),
  /** The question that it answers. */
  title: text,
  view: z.enum(Object.keys(views) as [keyof typeof views]),
  summary: text,
  /** Other words people search for. */
  keywords: text,
  /** The element that is selected at first. It has a rule of its own. */
  start: selector,
  /** The property that is open at first, and that the Cascade view is about. */
  property: z.string().regex(/^[a-z-]+$/),
  html: text,
  css: text,
  /** Reaches the edges of the page. */
  wide: z.boolean().optional(),
  /** What the drawing shows, and why. The tests check it in a real browser. */
  answer: text,
  /** What to do next, one after the other. */
  tries: z
    .array(
      z.strictObject({
        text,
        on: selector.optional(),
        /** Listed with the first one, also in a mode that would leave it out. */
        property: z
          .string()
          .regex(/^[a-z-]+$/)
          .optional(),
      }),
    )
    .min(1),
  /** Lessons and features that explain more. */
  related: z.array(text).min(1),
})

export type Example = z.infer<typeof exampleSchema>
