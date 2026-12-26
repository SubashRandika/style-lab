import { z } from 'zod'

// Used while building and in tests. Browser code imports only the types from here.

export const kinds = ['property', 'selector', 'at-rule', 'function', 'type'] as const

const support = z.strictObject({
  /** First version with support, or null when there is none. */
  since: z.string().nullable(),
  note: z.enum(['partial', 'prefix', 'flag', 'renamed', 'preview', 'unknown']).optional(),
})

export const factSchema = z
  .strictObject({
    id: z.string(),
    kind: z.enum(kinds),
    key: z.string().regex(/^[\w-]+$/),
    name: z.string().min(1),
    module: z.string().min(1),
    syntax: z.string().optional(),
    initial: z.string().optional(),
    inherited: z.string().optional(),
    appliesTo: z.string().optional(),
    percentages: z.string().optional(),
    computedValue: z.string().optional(),
    animationType: z.string().optional(),
    longhands: z.array(z.string()).optional(),
    aliasOf: z.string().optional(),
    includes: z.array(z.string()).optional(),
    baseline: z.enum(['widely', 'newly', 'limited', 'unknown']),
    baselineSince: z.string().optional(),
    support: z.strictObject({
      chrome: support,
      edge: support,
      firefox: support,
      safari: support,
      chrome_android: support,
      firefox_android: support,
      safari_ios: support,
    }),
    experimental: z.literal(true).optional(),
    deprecated: z.literal(true).optional(),
    vendor: z.literal(true).optional(),
    spec: z.url().optional(),
    mdn: z.url().optional(),
  })
  .refine((fact) => fact.id === `${fact.kind}:${fact.key}`, 'The id must be kind:key')

export type Fact = z.infer<typeof factSchema>
