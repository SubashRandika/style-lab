'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Autocomplete, Input, ListBox, ListBoxItem, SearchField, Text } from 'react-aria-components'
import type { Entry } from './entries'
import { loadSearch } from './search'

/** Loaded when first opened, by SearchButton. */
export default function SearchDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState<((query: string) => Entry[]) | 'failed'>()
  const results = typeof search === 'function' ? search(query) : []

  useEffect(() => {
    loadSearch().then(
      (ready) => setSearch(() => ready),
      () => setSearch('failed'),
    )
  }, [])

  useLayoutEffect(() => {
    const element = dialog.current!
    // Focuses the field itself. Focusing it earlier would make the browser return focus there.
    element.showModal()
    // Closing it before React removes it lets the browser return focus to where it was.
    return () => element.close()
  }, [])

  function open(entry: Entry | undefined) {
    if (!entry) return
    onClose()
    router.push(entry.path)
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Search"
      // Strict Mode closes and reopens it once; only a dialog that stayed closed counts.
      onClose={() => !dialog.current?.open && onClose()}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="panel mx-auto mb-auto mt-4 w-[calc(100vw-2rem)] max-w-xl rounded-float border border-line bg-surface-1 text-fg backdrop:bg-scrim sm:mt-[12dvh]"
    >
      <div className="flex max-h-[70dvh] flex-col">
        <Autocomplete inputValue={query} onInputChange={setQuery}>
          <SearchField
            aria-label="Search CSS features, modules and pages"
            className="border-b border-line p-2"
          >
            <Input
              placeholder="Search CSS features, modules and pages"
              className="min-h-10 w-full rounded-control bg-transparent px-2 text-lesson -outline-offset-2 placeholder:text-fg-2 [&::-webkit-search-cancel-button]:hidden"
              onKeyDown={(event) => {
                // Closes search at once, instead of clearing the text first.
                if (event.key === 'Escape') onClose()
                // The list highlights its first result a moment later. Enter does not wait for that.
                const highlighted = event.currentTarget.getAttribute('aria-activedescendant')
                if (event.key === 'Enter' && !highlighted) open(results[0])
              }}
            />
          </SearchField>
          <ListBox
            aria-label="Results"
            items={results}
            onAction={(id) => open(results.find((result) => result.id === id))}
            className="min-h-0 overflow-auto p-1 outline-none"
            renderEmptyState={() => (
              <p className="p-3 text-fg-2">
                {!search
                  ? 'Loading…'
                  : search === 'failed'
                    ? 'Search could not load. Check your connection, then close and open it again.'
                    : `Nothing matches “${query}”. Try a shorter word, or a topic such as “flexbox”.`}
              </p>
            )}
          >
            {(entry) => (
              <ListBoxItem
                textValue={entry.title}
                className="flex min-h-9 cursor-pointer items-center justify-between gap-4 rounded-control px-3 -outline-offset-2 data-focused:bg-surface-2 pointer-coarse:min-h-11"
              >
                <Text
                  slot="label"
                  className={
                    /^(Page|Module|Planned tool)$/.test(entry.detail) || entry.title.includes(' ')
                      ? ''
                      : 'font-mono'
                  }
                >
                  {entry.title}
                </Text>
                <Text slot="description" className="shrink-0 text-fg-2">
                  {entry.detail}
                </Text>
              </ListBoxItem>
            )}
          </ListBox>
        </Autocomplete>
      </div>
    </dialog>
  )
}
