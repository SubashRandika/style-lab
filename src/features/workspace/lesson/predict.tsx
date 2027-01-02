'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Lesson } from '@/content/lessons'
import { changeOf, measureName, withUnit, type Change } from '@/engines/diagnostics/goals'
import type { Measurement } from '@/engines/preview/messages'
import type { ExperimentStore, Source } from '@/stores/experiment'
import { useBench } from '../context'

const changes = ['more', 'same', 'less'] as const
const same = 'It stays the same'
const COUNTED = ['columns', 'rows', 'picked']
const ANSWERS: Record<string, Record<Change, string>> = {
  width: { more: 'It gets wider', same, less: 'It gets narrower' },
  height: { more: 'It gets taller', same, less: 'It gets shorter' },
}
const number: Record<Change, string> = {
  more: 'There are more',
  same: 'As many as before',
  less: 'There are fewer',
}
const OTHER: Record<Change, string> = { more: 'It gets larger', same, less: 'It gets smaller' }

/** Shows something in the preview and waits for what the browser measures for exactly that. */
const measure = (store: ExperimentStore, source: Source) =>
  new Promise<Measurement>((done) => {
    store.getState().edit(source)
    const check = () => {
      const { measured, measurement } = store.getState()
      if (measured?.css !== source.css || measured.html !== source.html) return false
      done(measurement!)
      return true
    }
    if (check()) return
    const stop = store.subscribe(() => check() && stop())
  })

type Props = NonNullable<Lesson['predict']> & {
  /** A task is running, and the answer would replace its page. */
  locked: boolean
  onAnswer: () => void
}

/** Asks what a change will do, then makes it. The browser decides which answer was right. */
export function Predict({ text, css, what, why, locked, onAnswer }: Props) {
  const { store, experiment, scene } = useBench()
  const [result, setResult] = useState<{ guess: Change } & ReturnType<typeof changeOf>>()
  const answers = COUNTED.includes(what) ? number : (ANSWERS[what] ?? OTHER)

  async function reveal(guess: Change) {
    // The question is about the experiment as it starts, whatever was changed in the meantime.
    const { html } = scene
    const before = await measure(store, { html, css: experiment.css })
    const after = await measure(store, { html, css })
    const change = changeOf(what, before, after)
    if (!change) return
    setResult({ guess, ...change })
    onAnswer()
  }

  const size = (value: number) => (
    <span className="font-mono text-measure">{withUnit(what, value)}</span>
  )
  return (
    <div>
      <p className="mb-3">{text}</p>
      {locked ? (
        <p>Close the task first. Your guess would replace its page.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {changes.map((change) => (
            <Button key={change} onPress={() => reveal(change)}>
              {answers[change]}
            </Button>
          ))}
        </div>
      )}
      <div role="status">
        {result && (
          <div className="mt-3 flex flex-col gap-2">
            <p>
              {result.guess === result.change ? (
                <>You expected “{answers[result.guess]}”, and that is what happened.</>
              ) : (
                <>
                  You expected “{answers[result.guess]}”. What happened:{' '}
                  {lower(answers[result.change])}.
                </>
              )}{' '}
              {measureName(what)}: {size(result.from)} before, {size(result.to)} after.
            </p>
            <p className="text-fg-2">{why}</p>
          </div>
        )}
      </div>
      <p className="mt-3 text-ui text-fg-2">
        You can turn these questions off in{' '}
        <Link href="/settings" className="text-fg underline underline-offset-4">
          Settings
        </Link>
        .
      </p>
    </div>
  )
}

const lower = (text: string) => text[0]!.toLowerCase() + text.slice(1)
