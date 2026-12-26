'use client'

import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Button,
  Disclosure,
  DisclosureGroup,
  DisclosurePanel,
  Heading,
} from 'react-aria-components'

type Props = {
  items: { id: string; title: string; content: ReactNode }[]
  defaultOpen?: string[]
  /** Let several sections stay open, so learners can compare them. */
  multiple?: boolean
}

export function Accordion({ items, defaultOpen, multiple = true }: Props) {
  return (
    <DisclosureGroup
      allowsMultipleExpanded={multiple}
      defaultExpandedKeys={defaultOpen}
      className="divide-y divide-line border-y border-line"
    >
      {items.map((item) => (
        <Disclosure key={item.id} id={item.id} className="group">
          <Heading level={3}>
            <Button
              slot="trigger"
              className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-control px-1 text-left font-medium data-hovered:bg-surface-2 pointer-coarse:min-h-11"
            >
              <ChevronRight
                size={16}
                aria-hidden
                className="shrink-0 text-fg-2 transition-transform group-data-expanded:rotate-90"
              />
              {item.title}
            </Button>
          </Heading>
          <DisclosurePanel>
            <div className="max-w-[70ch] pb-3 pl-7 pr-1 text-fg-2">{item.content}</div>
          </DisclosurePanel>
        </Disclosure>
      ))}
    </DisclosureGroup>
  )
}
