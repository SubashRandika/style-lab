/** Apart from the examples, so that a link to one does not load them all. */
export const examplePath = (id: string) => `/studios/x-ray/${id}`

const PREFIX = 'xray:'
/** What work on an example of the X-Ray is saved under. */
export const exampleKey = (id: string) => PREFIX + id
export const exampleOf = (key: string) =>
  key.startsWith(PREFIX) ? key.slice(PREFIX.length) : undefined
