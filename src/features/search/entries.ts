import { areas, navigation } from '@/content/areas'
import { lessonPath, lessons } from '@/content/lessons'
import { modules } from '@/content/modules'

export type Entry = { path: string; title: string; kind: string; keywords: string }

const page = (path: string, title: string, keywords = ''): Entry => ({
  path,
  title,
  kind: 'Page',
  keywords,
})

export const entries: Entry[] = [
  ...lessons.map((lesson) => ({
    path: lessonPath(lesson),
    title: lesson.title,
    kind: 'Lesson',
    keywords: `${lesson.module} ${lesson.keywords.join(' ')} ${lesson.values.map(({ value }) => value).join(' ')}`,
  })),
  ...navigation.map(({ path, title }) =>
    page(path, title, path === '/' ? 'home start curriculum' : ''),
  ),
  page('/settings', 'Settings', 'theme dark light mode reset delete data'),
  page('/help', 'Help', 'keyboard shortcuts'),
  page('/welcome', 'Welcome', 'start mode beginner'),
  page('/design-system', 'Design system', 'colours controls components'),
  ...modules
    .filter((module) => !lessons.some((lesson) => lesson.module === module.slug))
    .map((module) => ({
      path: `/#${module.slug}`,
      title: module.title,
      kind: 'Planned module',
      keywords: module.summary,
    })),
  ...Object.values(areas).flatMap((area) =>
    area.tools.map((tool) => ({
      path: area.path,
      title: tool.title,
      kind: 'Planned tool',
      keywords: tool.summary,
    })),
  ),
]

/**
 * Every word must match somewhere; matches in the title come first.
 * shortcut: a plain scan of about 40 entries. Phase 3 replaces it when the CSS registry joins.
 */
export function search(query: string): Entry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const score = (entry: Entry) => {
    const title = entry.title.toLowerCase()
    const all = `${title} ${entry.keywords.toLowerCase()} ${entry.kind.toLowerCase()}`
    if (!words.every((word) => all.includes(word))) return 0
    return words.every((word) => title.includes(word)) ? 2 : 1
  }
  return entries
    .map((entry) => ({ entry, score: score(entry) }))
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((result) => result.entry)
}
