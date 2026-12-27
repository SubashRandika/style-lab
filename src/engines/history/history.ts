/** Undo as whole states. They are small, so copies are simpler and safer than reversible steps. */
export type History<T> = {
  past: T[]
  present: T
  future: T[]
  /** Changes with the same key in a row are one step, for example one drag of a slider. */
  key?: string
}

const LIMIT = 200

export const startHistory = <T>(present: T): History<T> => ({ past: [], present, future: [] })

export function change<T>(history: History<T>, present: T, key?: string): History<T> {
  if (Object.is(present, history.present)) return history
  const same = key !== undefined && key === history.key
  return {
    past: same ? history.past : [...history.past, history.present].slice(-LIMIT),
    present,
    future: [],
    key,
  }
}

/** Ends a run of changes, so the next one starts a new step. */
export const settle = <T>(history: History<T>): History<T> =>
  history.key === undefined ? history : { ...history, key: undefined }

export function undo<T>({ past, present, future }: History<T>): History<T> {
  if (past.length === 0) return { past, present, future }
  return { past: past.slice(0, -1), present: past.at(-1)!, future: [present, ...future] }
}

export function redo<T>({ past, present, future }: History<T>): History<T> {
  if (future.length === 0) return { past, present, future }
  return { past: [...past, present], present: future[0]!, future: future.slice(1) }
}
