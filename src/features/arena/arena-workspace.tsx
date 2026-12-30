'use client'

import { useSearchParams } from 'next/navigation'
import { lazy, Suspense, useMemo, useState } from 'react'
import type { Places } from '@/content/curriculum'
import type { ExperimentData } from '@/content/experiments/data'
import type { Side } from '@/features/workspace/context'
import { readPath } from '@/features/workspace/read-path'
import { Workspace } from '@/features/workspace/workspace'
import { usePreferences } from '@/stores/preferences'
import { ArenaBar } from './bar'
import { ArenaDock } from './dock'
import type { About } from './inspector'

// Nothing in these can be shown before both sides are measured.
const ArenaInspector = lazy(() =>
  import('./inspector').then((file) => ({ default: file.ArenaInspector })),
)
const ArenaCode = lazy(() => import('./code').then((file) => ({ default: file.ArenaCode })))

export type ArenaProps = {
  title: string
  summary: string
  data: ExperimentData
  /** CSS of side B. Side A has the CSS of the experiment. */
  b: string
  names: Record<Side, string>
  main?: Side
  path: string
  more?: { label: string; path: string }
  places: Record<string, Places>
  about?: About
}

/** The page is built before the address is known, so it first shows the comparison as it starts. */
export function ArenaWorkspace(props: ArenaProps) {
  return (
    <Suspense fallback={<Arena {...props} />}>
      <WithAddress {...props} />
    </Suspense>
  )
}

function WithAddress(props: ArenaProps) {
  const params = useSearchParams()
  const saved = params.get('saved') ?? undefined
  return <Arena key={saved} {...props} savedId={saved} at={readPath(params)} />
}

export function Arena({
  title,
  summary,
  data,
  b,
  names,
  main = 'a',
  path,
  more = { label: 'All comparisons', path: '/studios/compare' },
  places,
  about,
  savedId,
  at,
}: ArenaProps & { savedId?: string; at?: string }) {
  // The same object as long as nothing changes, because the workspace remembers it.
  const { a: nameA, b: nameB } = names
  const stable = useMemo(() => ({ a: nameA, b: nameB }), [nameA, nameB])
  // One control is open at a time, in the dock or in the list, so there is one outcome to read.
  const [opened, setOpened] = useState<{ property: string; at: 'dock' | 'list' }>()
  const openAt = (at: 'dock' | 'list') => ({
    now: opened?.at === at ? opened.property : undefined,
    set: (property?: string) => setOpened(property ? { property, at } : undefined),
  })
  const [dock, list] = [openAt('dock'), openAt('list')]
  const explorer = usePreferences((state) => state.mode === 'explorer')
  return (
    <Workspace
      {...data}
      title={title}
      code={false}
      summary={summary}
      more={more}
      facts={[]}
      savedId={savedId}
      component={{ at }}
      inspector={
        <Suspense>
          <ArenaInspector places={places} about={about} active={list.now} setActive={list.set} />
        </Suspense>
      }
      arena={{
        names: stable,
        b,
        main,
        path,
        bar: <ArenaBar play={about?.play} />,
        dock: about && !explorer && (
          <ArenaDock tries={about.tries} opened={dock.now} onOpen={dock.set} />
        ),
        code: <ArenaCode />,
      }}
    />
  )
}
