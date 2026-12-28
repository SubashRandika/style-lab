/** Apart from the components, so that a link to one does not load them all. */
export const componentPath = (id: string) => `/studios/components/${id}`

const PREFIX = 'component:'
/** What work on a component is saved under. The Studio and the Property Lab share it. */
export const workKey = (id: string) => PREFIX + id
export const componentOf = (key: string) =>
  key.startsWith(PREFIX) ? key.slice(PREFIX.length) : undefined
