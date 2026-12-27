import { areas, navigation } from '@/content/areas'
import { features, lessonByFact } from '@/content/curriculum'
import { experiments } from '@/content/experiments'
import { experimentPath } from '@/content/experiments/path'
import { properties } from '@/content/experiments/properties'
import { modules } from '@/content/modules'
import { phrases } from '@/content/phrases'
import { factById } from '@/registry'
import { kindLabels } from '@/registry/labels'

/** Built on the server into /search-index.json. Browser code imports only the type. */
export type Entry = {
  id: string
  path: string
  title: string
  /** Shown beside the title. It says so when a feature has no lesson. */
  detail: string
  /** Other words to find it by. */
  words: string
  /** Above 1 comes first among equal matches; below 1 comes last. */
  weight: number
}

const page = (path: string, title: string, words = ''): Entry => ({
  id: `page:${path}`,
  path,
  title,
  detail: 'Page',
  words,
  weight: 1.5,
})

const phrasesFor = (id: string) =>
  phrases.filter(([, ids]) => ids.includes(id)).map(([phrase]) => phrase)

export const entries: Entry[] = [
  ...features.map((feature): Entry => {
    const fact = factById.get(feature.id)!
    const lesson = lessonByFact.get(feature.id)
    const control = properties.find(
      ({ property }) => `property:${property}` === feature.id,
    )?.control
    const old = feature.availability === 'deprecated' || feature.availability === 'vendor'
    return {
      id: feature.id,
      path: feature.path,
      title: feature.name,
      detail: lesson ? 'Lesson' : `${kindLabels[feature.kind].one}, no lesson yet`,
      words: [
        ...phrasesFor(feature.id),
        ...(fact.includes ?? []),
        ...(lesson ? lesson.keywords : []),
        ...(control?.type === 'choice' ? control.options.map(({ value }) => value) : []),
      ].join(' '),
      weight: lesson ? 3 : old ? 0.3 : 1,
    }
  }),
  ...modules.map((module): Entry => ({
    id: `module:${module.slug}`,
    path: `/learn/${module.slug}`,
    title: module.title,
    detail: 'Module',
    words: module.summary,
    weight: 1.5,
  })),
  ...experiments.map(({ property, summary }): Entry => ({
    id: `experiment:${property}`,
    path: experimentPath(property),
    title: `Experiment with ${property}`,
    detail: 'Property Lab',
    words: summary,
    weight: 0.9,
  })),
  ...navigation.map(({ path, title }) => page(path, title, path === '/' ? 'home start' : '')),
  page('/learn', 'Curriculum', 'all features modules explore'),
  page('/settings', 'Settings', 'theme dark light mode reset delete data'),
  page('/help', 'Help', 'keyboard shortcuts'),
  page('/welcome', 'Welcome', 'start mode beginner'),
  page('/design-system', 'Design system', 'colours controls components'),
  ...Object.values(areas).flatMap((area) =>
    area.tools.map((tool): Entry => ({
      id: `tool:${tool.title}`,
      path: area.path,
      title: tool.title,
      detail: 'Planned tool',
      words: tool.summary,
      weight: 0.8,
    })),
  ),
]
