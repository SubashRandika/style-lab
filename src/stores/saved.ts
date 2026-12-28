import { openDB, type DBSchema } from 'idb'
import { MAX_SOURCE, type Source } from './experiment'

export type SavedExperiment = Source & {
  version: 1
  id: string
  /** The id of the experiment. It has this name because every id was once a property. */
  property: string
  /** Null for work in progress, which is kept without being asked. */
  name: string | null
  /** What the work is compared with in the Arena. Work from before Phase 9 has none. */
  other?: Source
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
const isCurrent = (id: string) => id.startsWith('current:')

const isText = (one: unknown) => typeof one === 'string' && one.length <= MAX_SOURCE
const isSource = (one: Source | null) => isText(one?.html) && isText(one?.css)

/** Saved data can be old, edited or damaged. Anything that is not complete is left alone. */
export function readSaved(value: unknown): SavedExperiment | undefined {
  if (typeof value !== 'object' || value === null) return
  const { version, id, property, name, html, css, other, created, modified } =
    value as SavedExperiment
  if (version !== 1 || ![id, property, html, css].every(isText)) return
  if (name !== null && !isText(name)) return
  if (!Number.isFinite(created) || !Number.isFinite(modified)) return
  if (other !== undefined && !isSource(other)) return
  return {
    ...{ version, id, property, name, html, css, created, modified },
    ...(other && { other: { html: other.html, css: other.css } }),
  }
}

/**
 * The database cannot finish its work while a page is closing. So each change is first written to
 * local storage, at once, and taken out when the database has it. What is left over waits there
 * for the next visit. Without local storage everything still works, except for that last moment.
 */
const WAITING = 'stylelab:waiting:'
function storage<T>(work: () => T) {
  try {
    return work()
  } catch {
    return undefined // Blocked, full or damaged.
  }
}
type Waiting = Source & { property: string; other?: Source }
const readWaiting = (id: string) =>
  storage(() => {
    const { property, html, css, other } = JSON.parse(localStorage.getItem(WAITING + id) ?? '{}')
    return [property, html, css].every(isText) && (other === undefined || isSource(other))
      ? ({ property, html, css, other } as Waiting)
      : undefined
  })

export async function loadSaved(id: string) {
  const waiting = readWaiting(id)
  if (waiting) await keep(id, waiting.property, waiting, waiting.other)
  return withDatabase(async (db) => readSaved(await db.get('experiments', id)))
}

/**
 * Keeps the newest HTML and CSS of work in progress or of a named copy. A copy that was renamed or
 * deleted in another tab stays renamed or deleted. Returns false when there is nothing to update.
 */
export async function keep(id: string, property: string, { html, css }: Source, other?: Source) {
  const waiting = JSON.stringify({ property, html, css, other })
  storage(() => localStorage.setItem(WAITING + id, waiting))
  const kept = await withDatabase(async (db) => {
    const { store, done } = db.transaction('experiments', 'readwrite')
    const old = readSaved(await store.get(id))
    const now = Date.now()
    if (old || isCurrent(id))
      await store.put({
        ...(old ?? { version: 1, id, property, name: null, created: now }),
        html,
        css,
        ...(other && { other }),
        modified: now,
      })
    await done
    return Boolean(old) || isCurrent(id)
  })
  // A newer change may be waiting by now. That one stays.
  storage(() => {
    if (localStorage.getItem(WAITING + id) === waiting) localStorage.removeItem(WAITING + id)
  })
  return kept
}

/** Saves a new named copy and returns its id. */
export const saveCopy = (
  name: string,
  property: string,
  { html, css }: Source,
  other?: Source,
) =>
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
      ...(other && { other }),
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

export function removeSaved(id: string) {
  storage(() => localStorage.removeItem(WAITING + id))
  return withDatabase((db) => db.delete('experiments', id))
}
export function clearSaved() {
  storage(() => {
    for (const key of Object.keys(localStorage))
      if (key.startsWith(WAITING)) localStorage.removeItem(key)
  })
  return withDatabase((db) => db.clear('experiments'))
}
