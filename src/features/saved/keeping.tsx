'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { ExperimentStore } from '@/stores/experiment'
import { currentId, keep, loadSaved, saveCopy } from '@/stores/saved'
import { NameDialog } from './name-dialog'

/** Long enough to skip the steps of a drag, short enough to lose nothing that matters. */
const DELAY = 300

type State = 'loading' | 'ready' | 'missing' | 'unavailable'
type Props = {
  store: ExperimentStore
  /** The other side of a comparison in the Arena, which is saved with it. */
  other?: ExperimentStore
  /** Where this work is opened. */
  path: string
  experiment: string
  /** What it is called, when that differs from its id. */
  name?: string
  savedId?: string
}

const presentOf = (store: ExperimentStore) => store.getState().history.present

/** Brings back earlier work, then keeps every change on this device without being asked. */
function useKeeping({ store, other, experiment, savedId }: Props) {
  const [state, setState] = useState<State>('loading')
  const [name, setName] = useState<string | null>(null)

  useEffect(() => {
    const id = savedId ?? currentId(experiment)
    let ready = false
    let opening = false
    let changed = false
    let stopped = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const write = () => {
      clearTimeout(timer)
      if (!ready || !changed) return
      changed = false
      keep(id, experiment, presentOf(store), other && presentOf(other)).then(
        (kept) => !kept && setState('missing'),
        () => setState('unavailable'),
      )
    }
    const later = () => {
      clearTimeout(timer)
      timer = setTimeout(write, DELAY)
    }
    const stops = [store, ...(other ? [other] : [])].map((one) =>
      one.subscribe((next, before) => {
        if (opening || next.history.present === before.history.present) return
        changed = true
        later()
      }),
    )
    loadSaved(id).then(
      (found) => {
        if (stopped) return
        if (savedId && found?.property !== experiment) return setState('missing')
        // A change made while this was loading is newer than what was saved.
        if (found && !changed) {
          opening = true
          store.getState().open({ html: found.html, css: found.css })
          if (found.other) other?.getState().open(found.other)
          opening = false
        }
        ready = true
        if (changed) later()
        setName(found?.name ?? null)
        setState('ready')
      },
      () => !stopped && setState('unavailable'),
    )

    const onHide = () => document.visibilityState === 'hidden' && write()
    addEventListener('pagehide', write)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      stopped = true
      for (const stop of stops) stop()
      write()
      removeEventListener('pagehide', write)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [store, other, experiment, savedId])

  return { state, name }
}

export function Keeping(props: Props) {
  const { store, other, experiment, path } = props
  const { state, name } = useKeeping(props)
  const [result, setResult] = useState<{ name: string } | 'failed'>()

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-fg-2">
      <NameDialog
        trigger="Save a copy"
        title="Save a copy"
        action="Save"
        initial={props.name ?? `${experiment} experiment`}
        onName={(chosen) =>
          saveCopy(chosen, experiment, presentOf(store), other && presentOf(other)).then(
            () => setResult({ name: chosen }),
            () => setResult('failed'),
          )
        }
      />
      {/* Takes up its space while loading, so that nothing below it moves. */}
      <p className={state === 'loading' ? 'invisible' : ''}>
        {(state === 'ready' || state === 'loading') &&
          (name === null
            ? 'Your changes are kept on this device.'
            : `This is your copy “${name}”. Changes to it are kept.`)}
        {state === 'missing' && (
          <>
            This saved copy is not on this device any more, so changes here are not kept.{' '}
            <Link href={path} className="text-accent underline underline-offset-4">
              Open the experiment without it
            </Link>
          </>
        )}
        {state === 'unavailable' &&
          'This browser does not let StyleLab store anything, so your changes will be lost when you leave.'}
      </p>
      <p role="status">
        {result === 'failed' && 'The copy could not be saved. This browser did not allow it.'}
        {typeof result === 'object' && (
          <>
            Saved “{result.name}”.{' '}
            <Link href="/lab" className="text-accent underline underline-offset-4">
              See saved work
            </Link>
          </>
        )}
      </p>
    </div>
  )
}
