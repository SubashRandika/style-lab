'use client'

import { useEffect, useState } from 'react'
import { useStore } from 'zustand'
import { Button } from '@/components/ui/button'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Switch } from '@/components/ui/switch'
import { useBench, type Side } from '@/features/workspace/context'
import { FOLDED } from '@/features/workspace/preview'
import type { ExperimentStore } from '@/stores/experiment'
import { usePreferences } from '@/stores/preferences'
import { MOST, useDiffering } from './use-differing'

/** When somebody scrolls one page, the other one follows. */
function useSameScroll(from: ExperimentStore, to: ExperimentStore) {
  useEffect(
    () =>
      from.subscribe(({ scrolled }, before) => {
        if (scrolled && scrolled !== before.scrolled)
          to.getState().frame?.scroll(scrolled.x, scrolled.y)
      }),
    [from, to],
  )
}

export function ArenaBar({ play }: { play?: string }) {
  const { stores, side, setSide, arena } = useBench()
  const { names, both, setBoth } = arena!
  const explorer = usePreferences((state) => state.mode === 'explorer')
  const [numbered, setNumbered] = useState(true)
  const all = [stores.a, stores.b!]
  useSameScroll(all[0]!, all[1]!)
  useSameScroll(all[1]!, all[0]!)
  const found = useDiffering()

  useEffect(() => {
    const paths = numbered
      ? (found?.boxes.slice(0, MOST).map(({ element }) => element.path) ?? [])
      : []
    for (const store of [stores.a, stores.b!]) store.getState().frame?.differing(paths)
  }, [found, numbered, stores])

  return (
    <>
      <SegmentedControl<Side>
        label="Side"
        value={side}
        options={[
          { value: 'a', label: `A: ${names.a}` },
          { value: 'b', label: `B: ${names.b}` },
        ]}
        onChange={setSide}
      />
      <div className={FOLDED}>
        {!explorer && (
          <Switch isSelected={both} onChange={setBoth}>
            Change both
          </Switch>
        )}
        <Switch isSelected={numbered} onChange={setNumbered}>
          Number what differs
        </Switch>
      </div>
      {play && <Play press={play} />}
    </>
  )
}

/** Both sides start at the same moment. Nothing moves before somebody asks for it. */
function Play({ press }: { press: string }) {
  const { stores } = useBench()
  const ready = useStore(stores.b!, (state) => state.measurement !== undefined)
  const play = (on: boolean) => {
    for (const store of [stores.a, stores.b!]) store.getState().frame?.play(press, on)
  }
  return (
    <div className="flex gap-2">
      <Button onPress={() => play(true)} isDisabled={!ready}>
        Play again
      </Button>
      <Button onPress={() => play(false)} isDisabled={!ready}>
        Take it back
      </Button>
    </div>
  )
}
