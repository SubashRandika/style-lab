import type { ReactNode } from 'react'
import { Page } from '@/components/layout/page'
import { Planned } from '@/components/ui/planned'
import { areas, type AreaId } from '@/content/areas'

/** What an area offers now, if anything, and then what is still to come. */
export function Overview({ area, children }: { area: AreaId; children?: ReactNode }) {
  const { title, summary, tools } = areas[area]
  return (
    <Page title={title} summary={summary}>
      {children && <div className="mb-12 flex flex-col gap-12">{children}</div>}
      {tools.length > 0 && <h2 className="mb-3 text-section font-semibold">What is coming</h2>}
      <ul>
        {tools.map((tool) => (
          <li
            key={tool.title}
            className="flex items-start justify-between gap-4 border-t border-line py-4"
          >
            <div>
              <h3 className="font-medium">{tool.title}</h3>
              <p className="max-w-text text-fg-2">{tool.summary}</p>
            </div>
            <Planned />
          </li>
        ))}
      </ul>
    </Page>
  )
}
