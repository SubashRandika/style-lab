'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useId, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { NativeSelect } from '@/components/ui/native-select'
import { filterCards } from './filter'

export type Card = {
  id: string
  path: string
  title: string
  category: string
  summary: string
  /** Other words people search for. */
  keywords: string
  /** The whole page, for the picture of it. A comparison has two. */
  pages: string[]
}
type Props = {
  cards: Card[]
  categories: readonly { id: string; title: string }[]
  /** What one of them is called. */
  one: string
  /** What the categories are called. */
  filter: string
}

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
  one,
  filter,
  q = '',
  category: asked = '',
}: Props & { q?: string; category?: string }) {
  const searchId = useId()
  const search = useRef<HTMLInputElement>(null)
  // An unknown category in an address is ignored.
  const category = categories.some(({ id }) => id === asked) ? asked : ''
  const matches = filterCards(cards, q, category)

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
        aria-label={`Filter ${one}s`}
        className="mb-4 grid gap-3 sm:grid-cols-[2fr_1fr]"
      >
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor={searchId}>Search {one}s</label>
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
          label={filter}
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
          {matches.length} {one}
          {matches.length === 1 ? '' : 's'}
        </p>
        {(q || category) && <Button onPress={clear}>Clear filters</Button>}
      </div>
      {matches.length === 0 && (
        <p className="border-t border-line py-6 text-fg-2">
          No {one} matches. Try another word, or clear the filters.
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

function Item({ path, title, summary, pages }: Card) {
  return (
    <li className="group relative flex flex-col gap-3">
      {/* The page itself, small. Inert, so that nobody ends up inside it. */}
      <div inert className="rounded-panel bg-mat p-4 group-hover:bg-mat/85">
        <div
          className={`paper flex divide-x divide-line overflow-hidden ${pages.length > 1 ? 'aspect-[2/1]' : 'aspect-[8/5]'}`}
        >
          {pages.map((page) => (
            <div key={page} className="flex-1 overflow-hidden">
              <iframe
                title=""
                sandbox=""
                loading="lazy"
                srcDoc={page}
                className={`origin-top-left ${pages.length > 1 ? 'size-[222.3%] scale-45' : 'size-[166.7%] scale-60'}`}
              />
            </div>
          ))}
        </div>
      </div>
      <div>
        <h3 className="font-medium">
          <Link
            href={path}
            className="text-fg underline underline-offset-4 after:absolute after:inset-0"
          >
            {title}
          </Link>
        </h3>
        <p className="text-fg-2">{summary}</p>
      </div>
    </li>
  )
}
