import data from './data/facts.json'
import sourceVersions from './data/sources.json'
import { factSchema, type Fact } from './schema'

// Large: import it from server code, scripts and tests only. The JavaScript budget catches mistakes.

/** Every CSS feature. An invalid record throws here, which fails the build. */
export const facts: Fact[] = factSchema.array().parse(data)

export const factById = new Map(facts.map((fact) => [fact.id, fact]))
if (factById.size !== facts.length) throw new Error('Two features share an id')

export const sources: Record<string, string> = sourceVersions
