/** Apart from the examples, so that a link to one does not load them all. */
export const motionPath = (id: string) => `/studios/motion/${id}`

const PREFIX = 'motion:'
/** What work on an example of the Motion Studio is saved under. */
export const motionKey = (id: string) => PREFIX + id
export const motionOf = (key: string) =>
  key.startsWith(PREFIX) ? key.slice(PREFIX.length) : undefined
