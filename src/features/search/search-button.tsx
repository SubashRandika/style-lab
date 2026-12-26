'use client'

import { Search } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const SearchDialog = dynamic(() => import('./search-dialog'), { ssr: false })

export function SearchButton() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== 'k' ||
        !(event.ctrlKey || event.metaKey) ||
        event.altKey ||
        event.shiftKey
      )
        return
      event.preventDefault()
      setOpen((current) => !current)
    }
    addEventListener('keydown', onKeyDown)
    return () => removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-keyshortcuts="Control+K Meta+K"
        className="flex h-8 cursor-pointer items-center gap-2 rounded-control text-fg-2 hover:text-fg max-md:w-8 max-md:justify-center md:border md:border-control md:px-2.5 md:hover:border-fg-2 xl:w-56 pointer-coarse:h-11 pointer-coarse:max-md:w-11"
      >
        <Search size={16} aria-hidden />
        <span className="max-md:sr-only">Search</span>
        <kbd aria-hidden className="ml-auto font-mono max-xl:hidden">
          Ctrl K
        </kbd>
      </button>
      {open && <SearchDialog onClose={() => setOpen(false)} />}
    </>
  )
}
