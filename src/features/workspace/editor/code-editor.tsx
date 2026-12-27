'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { MAX_SOURCE } from '@/stores/experiment'
import { useBench, useSource } from '../context'

type Props = { language: 'css' | 'html' }

/** Typing without a pause this long is one step to undo. */
const PAUSE = 1000

function useEdit(language: Props['language']) {
  const { store } = useBench()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(
    () => () => {
      clearTimeout(timer.current)
      store.getState().settle()
    },
    [store],
  )
  return useCallback(
    (value: string) => {
      store.getState().edit({ [language]: value }, `type:${language}`)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => store.getState().settle(), PAUSE)
    },
    [store, language],
  )
}

/** Monaco does not support touch devices, so they get a plain text area (D-08). */
const simple = '(pointer: coarse), (width < 48rem)'
const never = () => () => {}

export function CodeEditor({ language }: Props) {
  const plain = useSyncExternalStore(
    never,
    () => matchMedia(simple).matches,
    () => true,
  )
  const [failed, setFailed] = useState(false)
  return plain || failed ? (
    <PlainEditor language={language} />
  ) : (
    <FullEditor language={language} onFail={() => setFailed(true)} />
  )
}

function PlainEditor({ language }: Props) {
  const source = useSource()[language]
  const edit = useEdit(language)
  return (
    <textarea
      aria-label={language.toUpperCase()}
      value={source}
      maxLength={MAX_SOURCE}
      onChange={(event) => edit(event.target.value)}
      spellCheck={false}
      autoCapitalize="off"
      autoCorrect="off"
      rows={Math.min(20, source.split('\n').length + 1)}
      className="w-full resize-y overflow-x-auto whitespace-pre rounded-control border border-control bg-bg p-2 font-mono"
    />
  )
}

function FullEditor({ language, onFail }: Props & { onFail: () => void }) {
  const { store } = useBench()
  const container = useRef<HTMLDivElement>(null)
  const edit = useEdit(language)
  const fail = useRef(onFail)
  const [state, setState] = useState<'loading' | 'ready'>('loading')
  const [tooLong, setTooLong] = useState(false)

  useEffect(() => {
    let stop = () => {}
    let stopped = false
    import('./monaco').then(
      ({ createEditor }) => {
        if (stopped) return
        const read = () => store.getState().history.present[language]
        const editor = createEditor(container.current!, {
          language,
          value: read(),
          onChange: (value) => {
            const long = value.length > MAX_SOURCE
            setTooLong(long)
            if (long) queueMicrotask(() => editor.update(read()))
            else edit(value)
          },
        })
        const unsubscribe = store.subscribe(() => editor.update(read()))
        stop = () => {
          unsubscribe()
          editor.dispose()
        }
        setState('ready')
        editor.focus()
      },
      () => !stopped && fail.current(),
    )
    return () => {
      stopped = true
      stop()
    }
  }, [store, language, edit])

  return (
    <div>
      {state === 'loading' && <p className="text-fg-2">Loading the editor…</p>}
      <div
        ref={container}
        className="overflow-hidden rounded-control border border-control font-mono focus-within:border-accent"
      />
      <p role="status" className="text-error">
        {tooLong &&
          `At most ${MAX_SOURCE.toLocaleString('en-GB')} characters fit here. That change was taken back.`}
      </p>
    </div>
  )
}
