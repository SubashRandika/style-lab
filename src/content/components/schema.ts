import { z } from 'zod'

// Used while building and in tests. Browser code imports only the types from here.

const text = z.string().trim().min(1)

export const categories = [
  { id: 'navigation', title: 'Navigation' },
  { id: 'shop', title: 'E-commerce' },
  { id: 'saas', title: 'SaaS' },
  { id: 'forms', title: 'Forms' },
  { id: 'marketing', title: 'Marketing' },
  { id: 'application', title: 'Application' },
] as const

export const componentSchema = z.strictObject({
  /** Names its address and the work saved with it, so it never changes. */
  id: z.string().regex(/^[a-z-]+$/),
  title: text,
  category: z.enum(categories.map(({ id }) => id)),
  summary: text,
  /** Other words people search for. */
  keywords: text,
  /** The element that is selected at first. Its class has a rule of its own. */
  start: z.string().regex(/^\.[a-z-]+$/),
  html: text,
  css: text,
  /** Reaches the edges of the page, as the real one would. */
  wide: z.boolean().optional(),
  /** What the real thing needs besides HTML and CSS. */
  limit: text.optional(),
})

export type Component = z.infer<typeof componentSchema>
