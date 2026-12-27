import { openDB, type DBSchema } from 'idb'
import { MAX_SOURCE, type Source } from './experiment'

export type SavedExperiment = Source & {
  version: 1
  id: string
  property: string
  /** Null for work in progress, which is kept without being asked. */
  name: string | null
  created: number
  modified: number
}

interface Database extends DBSchema {
  experiments: { key: string; value: unknown }
}

/** Opened for each use: a kept connection would block deleting or upgrading it from another tab. */
async function withDatabase<T>(work: (db: Awaited<ReturnType<typeof connect>>) => Promise<T>) {
  const db = await connect()
  try {
    return await work(db)
  } finally {
    db.close()
  }
}
const connect = () =>
  openDB<Database>('stylelab', 1, {
    upgrade: (db) => void db.createObjectStore('experiments', { keyPath: 'id' }),
  })

export const currentId = (property: string) => `current:${property}`

/** Saved data can be old, edited or damaged. Anything that is not complete is left alone. */
export function readSaved(value: unknown): SavedExperiment | undefined {
  if (typeof value !== 'object' || value === null) return
  const { version, id, property, name, html, css, created, modified } = value as SavedExperiment
  const text = (one: unknown) => typeof one === 'string' && one.length <= MAX_SOURCE
  if (version !== 1 || ![id, property, html, css].every(text)) return
  if (name !== null && !text(name)) return
  if (!Number.isFinite(created) || !Number.isFinite(modified)) return
  return { version, id, property, name, html, css, created, modified }
}

export const loadSaved = (id: string) =>
  withDatabase(async (db) => readSaved(await db.get('experiments', id)))

const current = (id: string) => id.startsWith('current:')

/**
 * Keeps the newest HTML and CSS of work in progress or of a named copy. A copy that was renamed or
 * deleted in another tab stays renamed or deleted. Returns false when there is nothing to update.
 */
export const keep = (id: string, property: string, { html, css }: Source) =>
  withDatabase(async (db) => {
    const { store, done } = db.transaction('experiments', 'readwrite')
    const old = readSaved(await store.get(id))
    const now = Date.now()
    if (old || current(id))
      await store.put({
        ...(old ?? { version: 1, id, property, name: null, created: now }),
        html,
        css,
        modified: now,
      })
    await done
    return Boolean(old) || current(id)
  })

/** Saves a new named copy and returns its id. */
export const saveCopy = (name: string, property: string, { html, css }: Source) =>
  withDatabase(async (db) => {
    const now = Date.now()
    const id = `copy:${now}`
    await db.add('experiments', {
      version: 1,
      id,
      property,
      name,
      html,
      css,
      created: now,
      modified: now,
    })
    return id
  })

export const renameSaved = (id: string, name: string) =>
  withDatabase(async (db) => {
    const old = readSaved(await db.get('experiments', id))
    if (old) await db.put('experiments', { ...old, name })
  })

/** Named copies, newest first. */
export const listSaved = () =>
  withDatabase(async (db) =>
    (await db.getAll('experiments'))
      .map(readSaved)
      .filter((one) => one !== undefined && one.name !== null)
      .map((one) => one as SavedExperiment & { name: string })
      .sort((a, b) => b.modified - a.modified),
  )

export const removeSaved = (id: string) => withDatabase((db) => db.delete('experiments', id))
export const clearSaved = () => withDatabase((db) => db.clear('experiments'))
