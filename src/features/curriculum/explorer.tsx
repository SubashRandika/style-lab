'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useId, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { NativeSelect } from '@/components/ui/native-select'
import type { Feature } from '@/content/curriculum'
import type { Module } from '@/content/modules'
import { FeatureList } from './feature-list'
import {
  filterFeatures,
  filterOptions,
  isFiltered,
  readFilters,
  type FilterName,
  type Filters,
} from './filters'

type Props = { features: Feature[]; modules: Module[] }

/** Filters live in the address, so a view can be shared and survives a reload. */
export function Explorer({ features, modules }: Props) {
  const filters = readFilters(useSearchParams(), modules)
  return <ExplorerView features={features} modules={modules} filters={filters} />
}

const setFilter = (name: FilterName, value: string) => {
  const params = new URLSearchParams(location.search)
  if (value) params.set(name, value)
  else params.delete(name)
  const search = params.toString()
  // Next keeps useSearchParams in step with this. It adds no history entry for each key press.
  history.replaceState(null, '', search ? `?${search}` : location.pathname)
}

const count = (number: number, noun: string) => `${number} ${noun}${number === 1 ? '' : 's'}`

/** Also rendered without filters on the server, before the address is known. */
export function ExplorerView({ features, modules, filters }: Props & { filters: Filters }) {
  const searchId = useId()
  const search = useRef<HTMLInputElement>(null)
  const filtered = isFiltered(filters)
  const matches = filterFeatures(features, filters)
  const groups = modules
    .map((module) => ({
      module,
      list: matches.filter((feature) => feature.module === module.slug),
    }))
    .filter(({ list }) => list.length > 0)
  // Hundreds of matches stay folded: easier to scan, and quick to show on a slow device.
  const open = filtered && (groups.length === 1 || matches.length <= 100)

  // The field keeps its own text, because the address updates too late for fast typing.
  useEffect(() => {
    if (search.current !== document.activeElement) search.current!.value = filters.q
  }, [filters.q])

  function clear() {
    search.current!.value = ''
    history.replaceState(null, '', location.pathname)
    // The button is about to disappear, and focus with it.
    search.current!.focus()
  }

  return (
    <>
      <div
        role="search"
        aria-label="Filter features"
        className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor={searchId}>Name contains</label>
          <input
            ref={search}
            id={searchId}
            type="search"
            defaultValue={filters.q}
            onChange={(event) => setFilter('q', event.target.value)}
            spellCheck={false}
            className="min-h-8 w-full rounded-control border border-control bg-bg px-2.5 font-mono text-fg hover:border-fg-2 pointer-coarse:min-h-11"
          />
        </div>
        <NativeSelect
          label="Module"
          value={filters.module}
          onChange={(value) => setFilter('module', value)}
          options={[
            { value: '', label: 'Any' },
            ...modules.map(({ slug, title }) => ({ value: slug, label: title })),
          ]}
        />
        {(['kind', 'lesson', 'support'] as const).map((name) => (
          <NativeSelect
            key={name}
            label={filterOptions[name].label}
            value={filters[name]}
            onChange={(value) => setFilter(name, value)}
            options={[{ value: '', label: 'Any' }, ...filterOptions[name].options]}
          />
        ))}
      </div>
      <div className="mb-4 flex min-h-11 items-center gap-4">
        <p role="status">{count(matches.length, 'feature')}</p>
        {filtered && <Button onPress={clear}>Clear filters</Button>}
      </div>
      {groups.length === 0 && (
        <p className="border-t border-line py-6 text-fg-2">
          Nothing matches all of these filters. Remove one, or clear them all.
        </p>
      )}
      {groups.map(({ module, list }) => {
        const lessons = list.filter((feature) => feature.progress !== 'none').length
        return (
          // The key changes with it, so groups open to show matches and close again after.
          <details
            key={`${module.slug}-${open}`}
            open={open}
            className="group border-t border-line"
          >
            <summary className="flex min-h-12 cursor-pointer flex-wrap items-center gap-x-4 px-1 -outline-offset-2 hover:bg-surface-2">
              <h2 className="font-medium">{module.title}</h2>
              <span className="text-fg-2">
                {count(list.length, 'feature')},{' '}
                {lessons ? count(lessons, 'lesson') : 'no lessons yet'}
              </span>
            </summary>
            <div className="pb-6 pl-1 sm:pl-5">
              <p className="mb-3 text-fg-2">
                {module.summary}{' '}
                <Link
                  href={`/learn/${module.slug}`}
                  className="text-accent underline underline-offset-4"
                >
                  Open the {module.title} module
                </Link>
              </p>
              <FeatureList features={list} />
            </div>
          </details>
        )
      })}
    </>
  )
}
