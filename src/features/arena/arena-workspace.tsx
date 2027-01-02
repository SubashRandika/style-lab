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
import type { Try } from './dock'
import type { About } from './inspector'

// Nothing in these can be shown before both sides are measured.
const ArenaInspector = lazy(() =>
  import('./inspector').then((file) => ({ default: file.ArenaInspector })),
)
// Explorer never shows it, and that is the mode everybody starts with.
const ArenaDock = lazy(() => import('./dock').then((file) => ({ default: file.ArenaDock })))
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
  const [opened, setOpened] = useState<{ dock?: Try; list?: string }>({})
  // What was asked for in the dock stays the first one in the list, with its facts and any value.
  const [tried, setTried] = useState<string>()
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
          <ArenaInspector
            places={places}
            about={about}
            tried={tried}
            active={opened.list}
            setActive={(list) => setOpened({ list })}
          />
        </Suspense>
      }
      arena={{
        names: stable,
        b,
        main,
        path,
        bar: <ArenaBar play={about?.play} />,
        dock: about && about.tries.length > 0 && !explorer && (
          <Suspense>
            <ArenaDock
              tries={about.tries}
              opened={opened.dock}
              onOpen={(dock) => {
                setOpened({ dock })
                if (dock) setTried(dock.property)
              }}
            />
          </Suspense>
        ),
        code: <ArenaCode />,
      }}
    />
  )
}
