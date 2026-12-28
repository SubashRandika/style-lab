'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useId, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { NativeSelect } from '@/components/ui/native-select'
import { componentPath } from '@/content/components/path'
import type { Component } from '@/content/components/schema'
import { filterComponents } from './filter'

type Category = { id: Component['category']; title: string }
export type Card = Pick<Component, 'id' | 'title' | 'category' | 'summary' | 'keywords'> & {
  /** The whole page, for the picture of it. */
  page: string
}
type Props = { cards: Card[]; categories: readonly Category[] }

/** The filters live in the address, so a view can be shared and survives a reload. */
export function Library(props: Props) {
  const params = useSearchParams()
  return (
    <LibraryView {...props} q={params.get('q') ?? ''} category={params.get('category') ?? ''} />
  )
}

const setFilter = (name: string, value: string) => {
  const params = new URLSearchParams(location.search)
  if (value) params.set(name, value)
  else params.delete(name)
  const search = params.toString()
  history.replaceState(null, '', search ? `?${search}` : location.pathname)
}

/** Also rendered without filters on the server, before the address is known. */
export function LibraryView({
  cards,
  categories,
  q = '',
  category: asked = '',
}: Props & { q?: string; category?: string }) {
  const searchId = useId()
  const search = useRef<HTMLInputElement>(null)
  // An unknown category in an address is ignored.
  const category = categories.some(({ id }) => id === asked) ? asked : ''
  const matches = filterComponents(cards, q, category)

  // The field keeps its own text, because the address updates too late for fast typing.
  useEffect(() => {
    if (search.current !== document.activeElement) search.current!.value = q
  }, [q])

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
        aria-label="Filter components"
        className="mb-4 grid gap-3 sm:grid-cols-[2fr_1fr]"
      >
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor={searchId}>Search components</label>
          <input
            ref={search}
            id={searchId}
            type="search"
            defaultValue={q}
            onChange={(event) => setFilter('q', event.target.value)}
            spellCheck={false}
            className="min-h-8 w-full rounded-control border border-control bg-bg px-2.5 text-fg hover:border-fg-2 pointer-coarse:min-h-11"
          />
        </div>
        <NativeSelect
          label="Category"
          value={category}
          onChange={(value) => setFilter('category', value)}
          options={[
            { value: '', label: 'Any' },
            ...categories.map(({ id, title }) => ({ value: id, label: title })),
          ]}
        />
      </div>
      <div className="mb-4 flex min-h-11 items-center gap-4">
        <p role="status">
          {matches.length} component{matches.length === 1 ? '' : 's'}
        </p>
        {(q || category) && <Button onPress={clear}>Clear filters</Button>}
      </div>
      {matches.length === 0 && (
        <p className="border-t border-line py-6 text-fg-2">
          No component matches. Try another word, or clear the filters.
        </p>
      )}
      {categories.map(({ id, title }) => {
        const list = matches.filter((card) => card.category === id)
        return (
          list.length > 0 && (
            <section key={id} className="border-t border-line py-6">
              <h2 className="mb-4 text-section font-semibold">{title}</h2>
              <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
                {list.map((card) => (
                  <Item key={card.id} {...card} />
                ))}
              </ul>
            </section>
          )
        )
      })}
    </>
  )
}

function Item({ id, title, summary, page }: Card) {
  return (
    <li className="group relative flex flex-col gap-3">
      {/* The component itself, small. Inert, so that nobody ends up inside it. */}
      <div
        inert
        className="aspect-[8/5] overflow-hidden rounded-panel border border-line group-hover:border-fg-2"
      >
        <iframe
          title=""
          sandbox=""
          loading="lazy"
          srcDoc={page}
          className="size-[166.7%] origin-top-left scale-60"
        />
      </div>
      <div>
        <h3 className="font-medium">
          <Link
            href={componentPath(id)}
            className="text-accent underline underline-offset-4 after:absolute after:inset-0"
          >
            {title}
          </Link>
        </h3>
        <p className="text-fg-2">{summary}</p>
      </div>
    </li>
  )
}
