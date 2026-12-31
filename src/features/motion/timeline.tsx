'use client'

import { Pause, Play, SkipBack } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { isComplete } from '@/engines/css/source'
import type { Move, Moved } from '@/engines/preview/messages'
import { useBench, useExperiment, usePick } from '@/features/workspace/context'
import { HistoryButtons } from '@/features/workspace/history-buttons'
import { Value } from '@/features/workspace/xray-parts'
import { EasingEditor } from './easing-editor'
import { keyOf, useMove, useMoveName, usePlay } from './moves'
import { usePlaying } from './playing'

const speeds = [0.1, 0.25, 0.5, 1, 2].map((speed) => ({
  value: String(speed),
  label: speed === 1 ? 'Full speed' : `${speed} ×`,
}))

/** Every movement of the page on one line of time, and the curve of the one that is chosen. */
export function Timeline() {
  const { less, setLess, loop, setLoop, speed, setSpeed } = usePlaying()
  const { store } = useBench()
  const motion = useExperiment((state) => state.motion)
  const move = useMove()
  const play = usePlay()
  const length = motion?.length ?? 0
  const playing = motion?.playing ?? false
  const scrolled = motion?.moves.some((one) => one.scrolls)

  // It plays once when the page opens, but never on a device that asks for less motion.
  const opened = useRef(false)
  useEffect(() => {
    if (opened.current || length === 0) return
    opened.current = true
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play({ playing: true, at: 0 })
  })

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <h2 className="font-sans font-semibold">Timeline</h2>
        <div className="flex gap-2">
          <Button
            variant="primary"
            isDisabled={length === 0}
            onPress={() => play({ playing: !playing })}
          >
            {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
            {playing ? 'Pause' : 'Play'}
          </Button>
          <Button isDisabled={length === 0} onPress={() => play({ at: 0 })}>
            <SkipBack size={16} aria-hidden />
            To the start
          </Button>
        </div>
        <Select
          label="Speed"
          inline
          value={String(speed)}
          options={speeds}
          onChange={(value) => {
            setSpeed(Number(value))
            play({ speed: Number(value) })
          }}
        />
        <Switch
          isSelected={loop}
          onChange={(on) => {
            setLoop(on)
            play({ loop: on })
          }}
        >
          Loop
        </Switch>
        <Switch isSelected={less} onChange={setLess}>
          Less motion (simulated)
        </Switch>
        <HistoryButtons />
      </div>
      {length > 0 && (
        <AskedSlider
          playing={playing}
          label="Moment"
          unit="ms"
          value={Math.round(motion!.at)}
          max={Math.ceil(length)}
          onChange={(at) => play({ playing: false, at })}
        />
      )}
      {scrolled && (
        <AskedSlider
          playing={playing}
          label="Scroll position"
          unit="px"
          value={Math.round(motion!.scroll.at)}
          max={Math.round(motion!.scroll.most)}
          onChange={(y) => store.getState().frame?.scroll(0, y)}
        />
      )}
      {motion && <Moves motion={motion} chosen={move && keyOf(move)} />}
      {move && <EasingEditor key={keyOf(move)} move={move} />}
    </>
  )
}

/** The preview answers a little later. Until then this shows what was asked for, so no key press is lost. */
function AskedSlider({
  playing,
  ...props
}: {
  playing: boolean
  label: string
  unit: string
  value: number
  max: number
  onChange: (value: number) => void
}) {
  const { value, max, onChange } = props
  const [asked, setAsked] = useState<number>()
  // The end can lie between two whole numbers.
  const isThere = value === asked || (asked === max && value > max - 2)
  if (asked !== undefined && (isThere || playing)) setAsked(undefined)
  return (
    <Slider
      {...props}
      value={asked ?? value}
      onChange={(next) => {
        setAsked(next)
        onChange(next)
      }}
    />
  )
}

function Moves({ motion, chosen }: { motion: Moved; chosen: string | undefined }) {
  const { less, setChosen } = usePlaying()
  const pick = usePick()
  const nameOf = useMoveName()
  const complete = useExperiment((state) => isComplete(state.history.present.css))
  const { moves, length, at } = motion
  if (moves.length === 0)
    return (
      <p className="py-2">
        {!complete
          ? 'A bracket, quote or comment in the CSS is not closed yet. The movements appear after that.'
          : less
            ? 'Nothing moves. This is what somebody sees who asks for less motion.'
            : 'Nothing moves. Select an element and add a transition or an animation to it.'}
      </p>
    )
  return (
    <ul aria-label="Movements" className="flex flex-col">
      {moves.map((move) => {
        const key = keyOf(move)
        const isChosen = key === chosen
        return (
          <li
            key={key}
            className="grid grid-cols-[1fr_8rem] items-center gap-4 border-t border-line pointer-coarse:grid-cols-[1fr_10rem]"
          >
            <button
              type="button"
              aria-pressed={isChosen}
              onClick={() => {
                setChosen(key)
                if (move.path) pick(move.path, false)
              }}
              className={`relative min-h-10 cursor-pointer px-2 py-1 text-left -outline-offset-2 hover:bg-surface-2 pointer-coarse:min-h-11 ${isChosen ? 'bg-surface-2' : ''}`}
            >
              <span className="flex flex-wrap items-baseline gap-x-2 text-label">
                <span className={`font-mono ${isChosen ? 'font-semibold' : ''}`}>
                  {nameOf(move)} {move.name}
                </span>
                <span className="text-fg-2">{timesOf(move)}</span>
                <span className="ml-auto">{whereOf(move, at)}</span>
              </span>
              {!move.scrolls && length > 0 && <Bar move={move} length={length} at={at} />}
            </button>
            <p className="text-label wrap-anywhere">
              {move.values.map(([property, value]) => (
                <span key={property} className="block">
                  {move.values.length > 1 && (
                    <span className="font-mono text-fg-2">{property} </span>
                  )}
                  <Value>{shorter(value)}</Value>
                </span>
              ))}
            </p>
          </li>
        )
      })}
    </ul>
  )
}

/** When it moves, on the same scale as the slider above it. */
function Bar({ move: { delay, end }, length, at }: { move: Move; length: number; at: number }) {
  const from = Math.max(0, delay)
  const part = (time: number) => `${(time / length) * 100}%`
  return (
    <span aria-hidden className="relative my-1 block h-2 bg-line">
      <span
        className="drawn absolute inset-y-0 bg-fg"
        style={{ left: part(from), width: part(Math.max(0, end - from)) }}
      />
      <span
        className="drawn absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-measure"
        style={{ left: part(at) }}
      />
    </span>
  )
}

/** Two digits are enough beside a picture. The computed styles have all of them. */
const shorter = (value: string) =>
  value.replace(/\d+\.\d{3,}/g, (number) => String(Math.round(Number(number) * 100) / 100))

function timesOf({ scrolls, stopped, delay, duration, rounds }: Move) {
  if (scrolls) return 'follows scrolling'
  const times = [`${duration ?? 0}ms`]
  if (delay) times.push(delay > 0 ? `after ${delay}ms` : `starts ${-delay}ms in`)
  if (rounds === null) times.push('without an end, only the first rounds are shown')
  else if (rounds !== 1) times.push(`${rounds} rounds`)
  if (stopped) times.push('held by animation-play-state')
  return times.join(', ')
}

/** What the browser says about its progress. That of a transition has its curve in it already. */
function whereOf({ kind, progress, round, rounds, scrolls, delay }: Move, at: number) {
  if (progress === null)
    return (
      <span className="text-fg-2">
        {scrolls ? 'outside its range' : at < delay ? 'not started yet' : 'over'}
      </span>
    )
  const share = <Value>{`${Math.round(progress * 100)}%`}</Value>
  if (kind === 'transition') return <>{share} of the way</>
  if (scrolls || rounds === 1) return <>{share} of the steps</>
  return (
    <>
      round <Value>{(round ?? 0) + 1}</Value>, {share}
    </>
  )
}
