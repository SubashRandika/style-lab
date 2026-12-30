'use client'

import Link from 'next/link'
import { useSyncExternalStore } from 'react'
import { useStore } from 'zustand'
import type { Comparison } from '@/content/comparisons/schema'
import type { Places } from '@/content/curriculum'
import { Properties, Rules, Selected } from '@/features/studio/inspector'
import { BenchContext, useBench } from '@/features/workspace/context'
import { differencesOf, Rows } from '@/features/workspace/differences'
import { XRay } from '@/features/workspace/layers'
import { isChanged } from '@/features/workspace/history-buttons'
import { Section } from '@/features/workspace/section'
import { usePreferences } from '@/stores/preferences'
import { Reach } from './reach'
import { WhatDiffers } from './what-differs'
import { Widths } from './widths'

export type About = Pick<Comparison, 'why' | 'tries' | 'play'> & {
  suits: { a: string; b: string }
  related: { name: string; code: boolean; path: string }[]
}
type Props = {
  places: Record<string, Places>
  /** Only a ready-made comparison has an explanation. */
  about?: About
  /** The property that was last asked for in the dock. */
  tried: string | undefined
  /** The property that is open in the list. */
  active: string | undefined
  setActive: (property?: string) => void
}

export function ArenaInspector({ places, about, tried, active, setActive }: Props) {
  const { stores, xray } = useBench()
  const mode = usePreferences((state) => state.mode)
  const a = useStore(stores.a, (state) => state.measurement !== undefined)
  const b = useStore(stores.b!, (state) => state.measurement !== undefined)
  if (!a || !b) return null
  return (
    <>
      <WhatDiffers plays={about?.play !== undefined} />
      {about?.play && <LessMotion />}
      {about && <Why {...about} />}
      {mode !== 'explorer' && (
        <>
          <Selected />
          <Properties
            places={places}
            first={tried ? [tried] : []}
            why="You chose this one."
            active={active}
            setActive={setActive}
            Around={Reach}
          />
        </>
      )}
      {xray && <XRay />}
      {mode !== 'explorer' && <Widths />}
      {mode === 'engineer' && <Everything />}
      {about && (
        <Section title="Read more">
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {about.related.map(({ name, code, path }) => (
              <li key={path}>
                <Link
                  href={path}
                  prefetch={false}
                  className={`${code ? 'font-mono' : ''} inline-block py-0.5 text-fg underline underline-offset-4`}
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  )
}

const REDUCED = '(prefers-reduced-motion: reduce)'
const watchMotion = (listen: () => void) => {
  const query = matchMedia(REDUCED)
  query.addEventListener('change', listen)
  return () => query.removeEventListener('change', listen)
}

function LessMotion() {
  const reduced = useSyncExternalStore(
    watchMotion,
    () => matchMedia(REDUCED).matches,
    () => false,
  )
  return (
    reduced && (
      <Section title="Motion is off">
        <p>
          Your device asks for less motion, so both sides go straight to the end of the movement.
        </p>
      </Section>
    )
  )
}

function Why({ why, suits }: About) {
  const { stores, arena } = useBench()
  const a = useStore(stores.a, isChanged)
  const b = useStore(stores.b!, isChanged)
  const { names } = arena!
  return (
    <>
      <Section title="Why they differ">
        {(a || b) && (
          <p className="mb-2">
            This is about both sides as they start. You have changed{' '}
            {a && b ? 'both' : a ? 'A' : 'B'} since then.
          </p>
        )}
        <p className="text-fg-2">{why}</p>
      </Section>
      <Section title="When each one suits">
        <dl className="flex flex-col gap-3">
          {(['a', 'b'] as const).map((side) => (
            <div key={side}>
              <dt className="font-medium">
                {side.toUpperCase()}: {names[side]}
              </dt>
              <dd className="text-fg-2">{suits[side]}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3">Neither is better in general. It depends on what you are building.</p>
      </Section>
    </>
  )
}

/** For Engineer mode: nothing left out. */
function Everything() {
  const bench = useBench()
  const { stores } = bench
  const a = useStore(stores.a, (state) => state.measurement!)
  const b = useStore(stores.b!, (state) => state.measurement!)
  const rows = differencesOf(a, b)
  return (
    <>
      <Section title="Computed differences">
        {rows.length === 0 ? (
          <p>The browser computes the same for the selected element on both sides.</p>
        ) : (
          <Rows rows={rows} />
        )}
      </Section>
      {(['a', 'b'] as const).map((side) => (
        <BenchContext key={side} value={{ ...bench, store: stores[side]! }}>
          <Rules title={`Rules that apply in ${side.toUpperCase()}`} />
        </BenchContext>
      ))}
    </>
  )
}
