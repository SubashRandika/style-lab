import type { Feature } from '@/content/curriculum'
import type { Module } from '@/content/modules'
import { availabilityLabels, kindLabels } from '@/registry/labels'

const from = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }))

export const filterOptions = {
  kind: {
    label: 'Kind',
    options: Object.entries(kindLabels).map(([value, { many }]) => ({ value, label: many })),
  },
  lesson: {
    label: 'Progress',
    options: from({ yes: 'Has a lesson', no: 'No lesson yet', note: 'Short note' }),
  },
  support: { label: 'Browser support', options: from(availabilityLabels) },
} as const

const lessonFilter = { none: 'no', note: 'note', started: 'yes', complete: 'yes' }

export type FilterName = 'q' | 'module' | keyof typeof filterOptions

/** Unknown values in an address match nothing useful, so they are ignored. */
export function readFilters(params: { get(name: string): string | null }, modules: Module[]) {
  const pick = (name: string, allowed: readonly string[]) => {
    const value = params.get(name) ?? ''
    return allowed.includes(value) ? value : ''
  }
  const values = (name: keyof typeof filterOptions) =>
    pick(
      name,
      filterOptions[name].options.map((option) => option.value),
    )
  return {
    q: params.get('q') ?? '',
    module: pick(
      'module',
      modules.map((module) => module.slug),
    ),
    kind: values('kind'),
    lesson: values('lesson'),
    support: values('support'),
  } satisfies Record<FilterName, string>
}

export type Filters = ReturnType<typeof readFilters>

export const isFiltered = (filters: Filters) =>
  Object.values(filters).some((value) => value.trim() !== '')

export function filterFeatures(features: Feature[], filters: Filters) {
  const query = filters.q.trim().toLowerCase()
  return features.filter(
    (feature) =>
      (!query || feature.name.toLowerCase().includes(query)) &&
      (!filters.module || feature.module === filters.module) &&
      (!filters.kind || feature.kind === filters.kind) &&
      (!filters.support || feature.availability === filters.support) &&
      (!filters.lesson || lessonFilter[feature.progress] === filters.lesson),
  )
}
