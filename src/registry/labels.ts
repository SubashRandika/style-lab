import type { Fact } from './schema'

/** Words for registry data. Safe to use in the browser: it does not load the facts. */

export type Kind = Fact['kind']
export type Availability = 'widely' | 'newly' | 'limited' | 'unknown' | 'deprecated' | 'vendor'

export const kindLabels: Record<Kind, { one: string; many: string }> = {
  property: { one: 'Property', many: 'Properties' },
  selector: { one: 'Selector', many: 'Selectors' },
  'at-rule': { one: 'At-rule', many: 'At-rules' },
  function: { one: 'Function', many: 'Functions' },
  type: { one: 'Value type', many: 'Value types' },
}

export const availabilityLabels: Record<Availability, string> = {
  widely: 'All major browsers',
  newly: 'All major browsers, recently',
  limited: 'Some browsers',
  unknown: 'Support not classified',
  deprecated: 'Deprecated',
  vendor: 'Vendor-specific',
}

/** One label per feature. Deprecated and vendor-specific matter more than how many browsers have it. */
export const availability = (fact: Pick<Fact, 'vendor' | 'deprecated' | 'baseline'>) =>
  fact.vendor ? 'vendor' : fact.deprecated ? 'deprecated' : fact.baseline

export const factPath = ({ kind, key }: Pick<Fact, 'kind' | 'key'>) => `/reference/${kind}/${key}`
