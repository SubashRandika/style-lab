/** Apart from the comparisons, so that a link to one does not load them all. */
export const comparisonPath = (id: string) => `/studios/compare/${id}`

const PREFIX = 'comparison:'
/** What work on a comparison is saved under. */
export const comparisonKey = (id: string) => PREFIX + id
export const comparisonOf = (key: string) =>
  key.startsWith(PREFIX) ? key.slice(PREFIX.length) : undefined

export const OWN = 'before-and-after'
/** The learner's work on an experiment or a component, beside the original. */
export const beforeAndAfterPath = (work: string, saved?: string) =>
  `${comparisonPath(OWN)}?${new URLSearchParams({ of: work, ...(saved && { saved }) })}`
