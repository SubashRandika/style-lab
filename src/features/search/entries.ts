import { areas, navigation } from '@/content/areas'
import { arena, comparisons } from '@/content/comparisons'
import { comparisonPath } from '@/content/comparisons/path'
import { components, studio } from '@/content/components'
import { componentPath } from '@/content/components/path'
import { features, lessonByFact } from '@/content/curriculum'
import { examples, gallery } from '@/content/examples'
import { examplePath } from '@/content/examples/path'
import { motion, motionExamples } from '@/content/motion'
import { motionPath } from '@/content/motion/path'
import { responsivePages, universe } from '@/content/responsive'
import { responsivePath } from '@/content/responsive/path'
import { experiments } from '@/content/experiments'
import { experimentPath } from '@/content/experiments/path'
import { properties } from '@/content/experiments/properties'
import { lessons } from '@/content/lessons'
import { lessonPath } from '@/content/lessons/path'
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
  /** What people type when this is the first thing to show them. */
  best?: string[]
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
const bestFor = (id: string) => phrases.filter(([, ids]) => ids[0] === id).map(([phrase]) => phrase)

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
      detail: lesson
        ? 'Lesson'
        : `${kindLabels[feature.kind].one}, ${feature.progress === 'note' ? 'short note' : 'no lesson yet'}`,
      words: [
        ...phrasesFor(feature.id),
        ...(fact.includes ?? []),
        // Its other features would only fill the results.
        ...(lesson?.code && lesson.facts[0] === feature.id ? lesson.keywords : []),
        ...(control?.type === 'choice' ? control.options.map(({ value }) => value) : []),
      ].join(' '),
      weight: lesson ? 3 : old ? 0.3 : 1,
      best: bestFor(feature.id),
    }
  }),
  // The others are found as the feature they are named after.
  ...lessons
    .filter(({ code }) => !code)
    .map((lesson): Entry => ({
      id: `lesson:${lessonPath(lesson)}`,
      path: lessonPath(lesson),
      title: lesson.title,
      detail: 'Lesson',
      words: [...lesson.keywords, ...phrasesFor(`lesson:${lesson.module}/${lesson.slug}`)].join(
        ' ',
      ),
      weight: 3,
      best: bestFor(`lesson:${lesson.module}/${lesson.slug}`),
    })),
  ...modules.map((module): Entry => ({
    id: `module:${module.slug}`,
    path: `/learn/${module.slug}`,
    title: module.title,
    detail: 'Module',
    words: module.summary,
    weight: 1.5,
  })),
  ...experiments.map(({ id, title, summary }): Entry => ({
    id: `experiment:${id}`,
    path: experimentPath(id),
    title: title ?? `Experiment with ${id}`,
    detail: 'Property Lab',
    words: summary,
    weight: 0.9,
  })),
  ...components.map(({ id, title, summary, keywords }): Entry => ({
    id: `component:${id}`,
    path: componentPath(id),
    title,
    detail: studio.title,
    words: `${keywords} ${summary}`,
    weight: 1.2,
  })),
  ...comparisons.map(({ id, title, summary, keywords, a, b }): Entry => ({
    id: `comparison:${id}`,
    path: comparisonPath(id),
    title,
    detail: arena.title,
    words: `${keywords} ${a.name} ${b.name} ${summary}`,
    weight: 1.2,
    // Nobody types this for anything else.
    best: [`${a.name} vs ${b.name}`, `${b.name} vs ${a.name}`].map((one) => one.toLowerCase()),
  })),
  ...examples.map((one): Entry => ({
    id: `example:${one.id}`,
    path: examplePath(one.id),
    title: one.title,
    detail: gallery.title,
    words: `${one.keywords} ${one.summary} x-ray ${one.view}`,
    weight: 1.2,
  })),
  ...responsivePages.map((one): Entry => ({
    id: `responsive:${one.id}`,
    path: responsivePath(one.id),
    title: one.title,
    detail: universe.title,
    words: `${one.keywords} ${one.summary}`,
    weight: 1.2,
  })),
  ...motionExamples.map((one): Entry => ({
    id: `motion:${one.id}`,
    path: motionPath(one.id),
    title: one.title,
    detail: motion.title,
    words: `${one.keywords} ${one.summary}`,
    weight: 1.2,
  })),
  page(
    '/studios/motion',
    motion.title,
    'motion animation transition keyframes timeline easing curve bezier transform',
  ),
  page(
    '/studios/responsive',
    universe.title,
    'responsive viewport device size phone tablet breakpoint stress test rotate',
  ),
  page('/studios/x-ray', gallery.title, 'xray inspect debug devtools stacking context cascade why'),
  page('/studios/compare', arena.title, 'compare versus vs difference between side by side'),
  page('/studios/components', studio.title, 'components library examples'),
  ...navigation.map(({ path, title }) => page(path, title, path === '/' ? 'home start' : '')),
  page('/learn', 'Curriculum', 'all features modules explore'),
  page(
    '/learn/how-to-read-css',
    'How to read a CSS rule',
    'syntax selector property value declaration semicolon brace class basics beginner',
  ),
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
