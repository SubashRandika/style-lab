import type { Fact } from '@/registry/schema'
import type { FactRow } from './fact-list'

/** Never fill a gap by hand: say that the source has nothing. */
export const NOT_LISTED = 'Not listed in our sources'

export function factRows(fact: Fact): FactRow[] {
  const row = (name: string, value: string | undefined, code = false): FactRow =>
    value ? { name, value, code } : { name, value: NOT_LISTED }
  if (fact.kind === 'selector')
    return fact.syntax && fact.syntax !== fact.name ? [row('Syntax', fact.syntax, true)] : []
  if (fact.kind !== 'property') return [row('Syntax', fact.syntax, true)]
  // An alias behaves exactly like the property it stands for, so the sources describe only that.
  if (fact.aliasOf) return []
  const inherited = { yes: 'Yes', no: 'No' }[fact.inherited ?? ''] ?? fact.inherited
  return [
    row('Syntax', fact.syntax, true),
    row('Initial value', fact.initial, true),
    row('Applies to', fact.appliesTo),
    row('Inherited', inherited),
    row('Percentages', fact.percentages),
    row('Computed value', fact.computedValue),
    row('Animation', fact.animationType),
  ]
}

const notes = {
  partial: 'partly',
  prefix: 'with a vendor prefix',
  flag: 'behind a setting',
  renamed: 'under another name',
}

export function supportText({ since, note }: Fact['support']['chrome']) {
  if (note === 'unknown') return NOT_LISTED
  if (!since) return 'No'
  if (note === 'preview') return 'Preview versions only'
  const version = since.startsWith('≤') ? `${since.slice(1)} or earlier` : since
  return note ? `${version}, ${notes[note]}` : version
}

const month = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export function availabilityText(fact: Fact) {
  const since = fact.baselineSince
  const date = since && month.format(new Date(since.replace('≤', '')))
  const when = date ? (since.startsWith('≤') ? ` since ${date} or earlier` : ` since ${date}`) : ''
  return {
    widely: `Works in all major browsers${when}.`,
    newly: `Works in the current version of all major browsers${when}. Older versions may not have it.`,
    limited: 'Does not work in every major browser. Check the table before you rely on it.',
    unknown: 'Our sources do not classify its support. Check the table before you rely on it.',
  }[fact.baseline]
}
