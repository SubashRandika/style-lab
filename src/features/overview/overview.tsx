import { Page } from '@/components/layout/page'
import { Planned } from '@/components/ui/planned'
import { areas, type AreaId } from '@/content/areas'

export function Overview({ area }: { area: AreaId }) {
  const { title, summary, tools } = areas[area]
  return (
    <Page title={title} summary={summary}>
      <h2 className="text-section font-semibold">What is coming</h2>
      <p className="mb-5 text-fg-2">None of these are ready yet.</p>
      <ul>
        {tools.map((tool) => (
          <li
            key={tool.title}
            className="flex items-start justify-between gap-4 border-t border-line py-4"
          >
            <div>
              <h3 className="font-medium">{tool.title}</h3>
              <p className="max-w-[60ch] text-fg-2">{tool.summary}</p>
            </div>
            <Planned />
          </li>
        ))}
      </ul>
    </Page>
  )
}
