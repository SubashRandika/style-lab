/** Apart from the pages, so that a link to one does not load them all. */
export const responsivePath = (id: string) => `/studios/responsive/${id}`
/** A component of the Real-World Studio, with the same work. */
export const responsiveComponentPath = (id: string) => responsivePath(`component-${id}`)

const PREFIX = 'responsive:'
/** What work on a page of the Responsive Universe is saved under. */
export const responsiveKey = (id: string) => PREFIX + id
export const responsiveOf = (key: string) =>
  key.startsWith(PREFIX) ? key.slice(PREFIX.length) : undefined
