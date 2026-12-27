import MiniSearch from 'minisearch'
import type { Entry } from './entries'

const LIMIT = 50
const plain = (text: string) => text.toLowerCase().replace(/[@:<>()]/g, '')

export function createSearch(entries: Entry[]) {
  const index = new MiniSearch<Entry>({ fields: ['title', 'words'], storeFields: ['weight'] })
  index.addAll(entries)
  const byId = new Map(entries.map((entry) => [entry.id, entry]))

  return (query: string): Entry[] => {
    // Before anything is typed, offer what can be opened and used now.
    if (!query.trim())
      return entries.filter(({ detail }) => /^(Lesson|Page|Module|Property Lab)$/.test(detail))
    const options = {
      boost: { title: 3 },
      prefix: true,
      fuzzy: 0.2,
      boostDocument: (_id: unknown, _term: string, stored?: Record<string, unknown>) =>
        stored!.weight as number,
    }
    // Prefer entries with every word. If there are none, any word will do.
    const all = index.search(query, { ...options, combineWith: 'AND' })
    const results = all.length ? all : index.search(query, options)
    const asked = plain(query.trim())
    const exact = ({ title, best }: Entry) =>
      plain(title) === asked ? 2 : best?.some((phrase) => asked.includes(phrase)) ? 1 : 0
    return results
      .map((result) => byId.get(result.id as string)!)
      .sort((a, b) => exact(b) - exact(a))
      .slice(0, LIMIT)
  }
}

let loading: Promise<ReturnType<typeof createSearch>> | undefined

/** Loads the index once. A failure is forgotten, so that opening search again retries. */
export function loadSearch() {
  loading ??= fetch('/search-index.json')
    .then((response) => {
      if (!response.ok) throw new Error(`Search index: ${response.status}`)
      return response.json()
    })
    .then((entries: Entry[]) => createSearch(entries))
    .catch((error: unknown) => {
      loading = undefined
      throw error
    })
  return loading
}
