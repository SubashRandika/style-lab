'use client'

import type { ReactNode } from 'react'
import { Tab, TabList, TabPanel, Tabs as AriaTabs } from 'react-aria-components'

type Props = {
  label: string
  tabs: { id: string; title: string; content: ReactNode; isDisabled?: boolean }[]
}

export function Tabs({ label, tabs }: Props) {
  return (
    <AriaTabs className="flex min-w-0 flex-col">
      <TabList aria-label={label} className="flex overflow-x-auto border-b border-line p-1 pb-0">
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
        <TabPanel key={tab.id} id={tab.id} className="px-3 py-3">
          {tab.content}
        </TabPanel>
      ))}
    </AriaTabs>
  )
}
