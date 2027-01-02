'use client'

import type { ReactNode } from 'react'
import { Tab, TabList, TabPanel, Tabs as AriaTabs } from 'react-aria-components'

type Props = {
  label: string
  tabs: {
    id: string
    title: string
    content: ReactNode
    isDisabled?: boolean
    /** Stays on the page, hidden, while another tab is open, so that nothing in it is lost. */
    keep?: boolean
  }[]
  /** Only when something else can open a tab as well. */
  selected?: string
  onSelect?: (id: string) => void
  /** On a second row where there is no room, in place of scrolling sideways. */
  wrap?: boolean
}

export function Tabs({ label, tabs, selected, onSelect, wrap }: Props) {
  return (
    <AriaTabs
      selectedKey={selected}
      onSelectionChange={(key) => onSelect?.(String(key))}
      // It counts as focused while anything inside it is, which has an outline of its own.
      className="flex min-w-0 flex-col outline-none"
    >
      <TabList
        aria-label={label}
        className={`flex border-b border-line p-1 pb-0 ${wrap ? 'flex-wrap' : 'overflow-x-auto'}`}
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.id}
            id={tab.id}
            isDisabled={tab.isDisabled}
            className="min-h-9 cursor-pointer content-center whitespace-nowrap rounded-t-control border-b-3 border-transparent px-3 text-fg-2 transition-colors data-hovered:text-fg data-selected:border-on-accent data-selected:bg-accent data-selected:text-on-accent data-disabled:cursor-not-allowed data-disabled:opacity-50 pointer-coarse:min-h-11"
          >
            {tab.title}
          </Tab>
        ))}
      </TabList>
      {tabs.map((tab) => (
        <TabPanel
          key={tab.id}
          id={tab.id}
          shouldForceMount={tab.keep}
          className="px-3 py-3 data-inert:hidden"
        >
          {tab.content}
        </TabPanel>
      ))}
    </AriaTabs>
  )
}
