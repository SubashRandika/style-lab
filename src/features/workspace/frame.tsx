'use client'

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useEffect, useId, type CSSProperties, type ReactNode } from 'react'
import { Edge, EdgeButtons } from '@/components/ui/edge'
import { IconButton } from '@/components/ui/icon-button'
import { setPanel, usePreferences } from '@/stores/preferences'
import { CODE } from './history-buttons'

type Props = {
  panelTitle: 'Lesson' | 'Inspector'
  title: ReactNode
  stage: ReactNode
  readout?: ReactNode
  panel: ReactNode
  dock?: ReactNode
  code: ReactNode
}

/**
 * The arrangement of every workspace. The order here is the order for the keyboard and on small
 * screens. On wide ones the panel moves to the left of the rest (see .work in globals.css).
 * The steps of a lesson lead to the values. The Inspector only adds long tables, so it follows them.
 */
export function WorkspaceFrame({ panelTitle, title, stage, readout, panel, dock, code }: Props) {
  const id = useId()
  const beside = usePreferences((state) => state.inspector)
  const below = usePreferences((state) => state.code)
  const name = panelTitle.toLowerCase()
  const left = {
    name,
    position: 'left' as const,
    size: beside.size,
    onSizeChange: (size: number) => setPanel('inspector', { size }),
  }
  const bottom = {
    name: 'code',
    position: 'bottom' as const,
    size: below.size,
    onSizeChange: (size: number) => setPanel('code', { size }),
  }

  // The panels have their saved sizes one frame after this runs, so they can be shown.
  useEffect(() => {
    const frame = requestAnimationFrame(() => delete document.documentElement.dataset.restoring)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div
      className={`work group/work restoring:invisible ${beside.open ? '' : 'work-narrow'}`}
      data-code={below.open || undefined}
      style={{ '--left': beside.size, '--bottom': below.size } as CSSProperties}
      // Firefox leaves the page where it is while any part is in view, also when a bar covers most of it.
      onFocus={({ target }) =>
        target.matches(':focus-visible') && target.scrollIntoView({ block: 'nearest' })
      }
      // WebKit does not scroll at all when an arrow key moves the focus to another radio button.
      onKeyUp={({ target }) =>
        target instanceof HTMLInputElement &&
        target.type === 'radio' &&
        target.scrollIntoView({ block: 'nearest' })
      }
    >
      {title}
      {stage}
      {readout}
      {panelTitle === 'Inspector' && dock}
      <Edge
        {...left}
        controls={id}
        open={beside.open}
        onOpenChange={(open) => setPanel('inspector', { open })}
        className="work-edge max-wide:hidden"
      />
      <section
        id={id}
        aria-label={panelTitle}
        className="work-panel panel flex min-w-0 flex-col rounded-panel"
      >
        <header
          className={`flex min-h-12 shrink-0 flex-wrap items-center gap-1 p-1 pl-4 ${beside.open ? '' : 'wide:justify-center wide:pl-1'}`}
        >
          <h2 className={`mr-auto text-section font-bold ${beside.open ? '' : 'wide:sr-only'}`}>
            {panelTitle}
          </h2>
          {beside.open && (
            <div className="flex max-wide:hidden">
              <EdgeButtons {...left} />
            </div>
          )}
          <IconButton
            icon={beside.open ? PanelLeftClose : PanelLeftOpen}
            label={`${beside.open ? 'Hide' : 'Show'} ${name}`}
            onPress={() => setPanel('inspector', { open: !beside.open })}
          />
        </header>
        {/* Focusable so that the keyboard can scroll text that has no controls in it. */}
        <div
          role="group"
          aria-label={`${panelTitle} content`}
          tabIndex={0}
          hidden={!beside.open}
          className="min-h-0 flex-1 overflow-auto -outline-offset-2"
        >
          {panel}
        </div>
      </section>
      {panelTitle === 'Lesson' && dock}
      <Edge
        {...bottom}
        controls={CODE}
        open={below.open}
        onOpenChange={(open) => setPanel('code', { open })}
        className="max-wide:hidden"
      />
      <section
        id={CODE}
        aria-label="Code"
        hidden={!below.open}
        className="work-code panel flex min-w-0 flex-col rounded-panel"
      >
        <header className="flex min-h-12 shrink-0 items-center gap-1 p-1 pl-4">
          <h2 className="mr-auto text-section font-bold">Code</h2>
          <div className="flex max-wide:hidden">
            <EdgeButtons {...bottom} />
          </div>
        </header>
        <div
          role="group"
          aria-label="Code content"
          tabIndex={0}
          className="min-h-0 flex-1 overflow-auto -outline-offset-2"
        >
          {below.open && code}
        </div>
      </section>
    </div>
  )
}
