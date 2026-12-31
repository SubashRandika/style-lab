'use client'

import { Plus, Trash2 } from 'lucide-react'
import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { Button } from '@/components/ui/button'
import { NumberField } from '@/components/ui/field'
import { IconButton } from '@/components/ui/icon-button'
import { Select } from '@/components/ui/select'
import {
  NAMED,
  positions,
  readEasing,
  writeEasing,
  type Easing,
  type Position,
  type Stop,
} from '@/engines/css/easing'
import type { Move } from '@/engines/preview/messages'
import { useExperiment } from '@/features/workspace/context'
import { ControlGroup } from '@/features/workspace/controls'
import { useNextFocus } from '@/features/workspace/next-focus'
import { useMoveName, useMoveValues } from './moves'

const kinds = [
  { value: 'cubic', label: 'One smooth curve' },
  { value: 'steps', label: 'Steps' },
  { value: 'linear', label: 'Your own points' },
] as const
const starts: Record<Easing['kind'], Easing> = {
  cubic: { kind: 'cubic', points: [0.25, 0.1, 0.25, 1] },
  steps: { kind: 'steps', count: 4, position: 'jump-end' },
  linear: {
    kind: 'linear',
    stops: [
      { value: 0, at: 0 },
      { value: 1.1, at: 60 },
      { value: 1, at: 100 },
    ],
  },
}
const jumps: Record<Position, string> = {
  'jump-end': 'After each step',
  'jump-start': 'Before each step',
  'jump-both': 'Before and after',
  'jump-none': 'Only between',
}
const OWN = 'cubic-bezier()'

/** How the movement is spread over its time. */
export function EasingEditor({ move }: { move: Move }) {
  const property = `${move.kind}-timing-function`
  const { reachable, valueOf, write, drag, settle } = useMoveValues(move)
  const nameOf = useMoveName()
  // The panel says why.
  if (!reachable) return null
  const text = valueOf(property) ?? ''
  const easing = readEasing(text)
  const name = easing?.kind === 'cubic' ? writeEasing(easing) : ''
  return (
    <section aria-label="Curve" className="border-t border-line pt-2 pb-1">
      <ControlGroup>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <Curve
            text={text}
            easing={easing}
            move={move}
            onDrag={(next) => drag(property, writeEasing(next))}
            onDragEnd={settle}
          />
          <div className="flex min-w-64 flex-1 flex-col gap-2">
            <h3 className="font-sans font-semibold">
              Curve of <span className="font-mono">{`${nameOf(move)} ${move.name}`}</span>
            </h3>
            <p className="font-mono text-fg-2 wrap-anywhere">{text}</p>
            <div className="flex flex-wrap items-end gap-3 *:min-w-40">
              <Select
                label="Kind"
                value={easing?.kind ?? ''}
                options={[
                  ...(easing ? [] : [{ value: '', label: 'Written in the code' }]),
                  ...kinds,
                ]}
                onChange={(kind) =>
                  kind &&
                  kind !== easing?.kind &&
                  write(property, writeEasing(starts[kind as Easing['kind']]))
                }
              />
              {easing?.kind === 'cubic' && (
                <Select
                  label="Name"
                  value={NAMED[name] ? name : OWN}
                  options={[...Object.keys(NAMED), ...(NAMED[name] ? [] : [OWN])].map((one) => ({
                    value: one,
                    label: one,
                  }))}
                  onChange={(next) => next !== OWN && write(property, next)}
                />
              )}
            </div>
            {easing && (
              <Numbers easing={easing} onChange={(next) => write(property, writeEasing(next))} />
            )}
            <p className="text-fg-2">
              {move.kind === 'transition'
                ? 'It covers the whole way from one state to the other.'
                : 'It is used again between every two steps of the @keyframes.'}
            </p>
          </div>
        </div>
      </ControlGroup>
    </section>
  )
}

const SAMPLES = 200
/** The browser is asked where a movement with this curve is, moment by moment. */
function sample(easing: string) {
  try {
    const effect = new KeyframeEffect(null, null, { duration: SAMPLES, easing, fill: 'both' })
    const animation = new Animation(effect)
    return Array.from({ length: SAMPLES + 1 }, (_, time) => {
      animation.currentTime = time
      return effect.getComputedTiming().progress ?? 0
    })
  } catch {
    // The code can hold what only an element can resolve, such as a variable.
    return []
  }
}

const HANDLES = ['First', 'Second'] as const
const round = (number: number) => Math.round(number * 100) / 100

/** Time runs to the right and the way upwards. Between the thin lines it is on its way. */
function Curve({
  text,
  easing,
  move,
  onDrag,
  onDragEnd,
}: {
  text: string
  easing: Easing | undefined
  move: Move
  onDrag: (easing: Easing) => void
  onDragEnd: () => void
}) {
  const box = useRef<SVGSVGElement>(null)
  const [held, setHeld] = useState<0 | 1>()
  const line = useMemo(
    () => sample(text).map((way, time) => `${(time / SAMPLES) * 100} ${100 - way * 100}`),
    [text],
  )
  const points = easing?.kind === 'cubic' ? easing.points : undefined
  const follow = (event: PointerEvent) => {
    if (held === undefined || !points) return
    // The browser knows how the drawing is scaled.
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      box.current!.getScreenCTM()!.inverse(),
    )
    const next = [...points] as typeof points
    next[held * 2] = round(Math.min(1, Math.max(0, at.x / 100)))
    next[held * 2 + 1] = round(Math.min(1.5, Math.max(-0.5, 1 - at.y / 100)))
    onDrag({ kind: 'cubic', points: next })
  }
  const release = () => {
    if (held !== undefined) onDragEnd()
    setHeld(undefined)
  }
  // Only a transition has one curve for its whole way, so only there the moment is on it.
  const at = useExperiment((state) => state.motion?.at ?? 0)
  const { delay, duration, progress } = move
  const isOn = move.kind === 'transition' && progress !== null && duration
  return (
    <svg
      ref={box}
      viewBox="-8 -58 116 216"
      role="img"
      aria-label={`The curve of ${text}, as this browser runs it`}
      className="h-52 w-28 shrink-0 touch-none overflow-visible"
      onPointerMove={follow}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <path
        d="M0 0H100M0 100H100"
        className="stroke-control"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <path d="M0 0V100M100 0V100" className="stroke-line" strokeWidth="1" />
      {points && (
        <path
          d={`M0 100L${points[0] * 100} ${100 - points[1] * 100}M100 0L${points[2] * 100} ${100 - points[3] * 100}`}
          className="stroke-fg-2"
          strokeWidth="1.5"
        />
      )}
      <polyline points={line.join(' ')} fill="none" className="stroke-measure" strokeWidth="3" />
      {isOn && (
        <circle
          cx={((at - delay) / duration) * 100}
          cy={100 - progress * 100}
          r="5"
          className="fill-measure stroke-bg"
          strokeWidth="2"
        />
      )}
      {points &&
        HANDLES.map((name, index) => (
          <circle
            key={name}
            cx={points[index * 2]! * 100}
            cy={100 - points[index * 2 + 1]! * 100}
            r="7"
            className="cursor-grab fill-accent stroke-fg"
            strokeWidth="2"
            onPointerDown={(event) => {
              box.current!.setPointerCapture(event.pointerId)
              setHeld(index as 0 | 1)
            }}
          />
        ))}
    </svg>
  )
}

/** Every number of the curve, for the keyboard and for exact values. */
function Numbers({ easing, onChange }: { easing: Easing; onChange: (easing: Easing) => void }) {
  const { box, focusNext } = useNextFocus()
  const grid = 'grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] items-end gap-3'
  if (easing.kind === 'cubic')
    return (
      <div className={grid}>
        {easing.points.map((point, index) => {
          const isTime = index % 2 === 0
          return (
            <NumberField
              key={index}
              label={`${HANDLES[index < 2 ? 0 : 1]} handle, ${isTime ? 'time' : 'way'}`}
              value={round(point)}
              step={0.01}
              minValue={isTime ? 0 : undefined}
              maxValue={isTime ? 1 : undefined}
              onChange={(next) => {
                if (Number.isNaN(next)) return
                const points = [...easing.points] as typeof easing.points
                points[index] = next
                onChange({ kind: 'cubic', points })
              }}
            />
          )
        })}
      </div>
    )
  if (easing.kind === 'steps')
    return (
      <div className={grid}>
        <NumberField
          label="Number of steps"
          value={easing.count}
          minValue={easing.position === 'jump-none' ? 2 : 1}
          maxValue={100}
          onChange={(count) => !Number.isNaN(count) && onChange({ ...easing, count })}
        />
        <Select
          label="It jumps"
          value={easing.position}
          options={positions.map((value) => ({ value, label: jumps[value] }))}
          onChange={(position) => onChange({ ...easing, position })}
        />
      </div>
    )
  const { stops } = easing
  const add = 'Add a point'
  const put = (index: number, change: Partial<Stop>) =>
    onChange({
      kind: 'linear',
      stops: stops.map((stop, at) => (at === index ? { ...stop, ...change } : stop)),
    })
  return (
    <div ref={box} className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2">
        {stops.map(({ value, at }, index) => (
          <li key={index} className="flex flex-wrap items-end gap-2">
            <div className="w-32">
              <NumberField
                label={`Point ${index + 1}, time`}
                unit="%"
                value={round(at)}
                // A point never comes before the one in front of it.
                minValue={stops[index - 1]?.at ?? 0}
                maxValue={stops[index + 1]?.at ?? 100}
                onChange={(next) => !Number.isNaN(next) && put(index, { at: next })}
              />
            </div>
            <div className="w-32">
              <NumberField
                label={`Point ${index + 1}, way`}
                unit="%"
                value={Math.round(value * 1000) / 10}
                onChange={(next) => !Number.isNaN(next) && put(index, { value: next / 100 })}
              />
            </div>
            <IconButton
              icon={Trash2}
              label={`Remove point ${index + 1}`}
              isDisabled={stops.length <= 2}
              onPress={() => {
                focusNext(`Remove point ${index + 1}`, `Remove point ${index}`, add)
                onChange({ kind: 'linear', stops: stops.filter((_, at) => at !== index) })
              }}
            />
          </li>
        ))}
      </ol>
      <div>
        <Button
          isDisabled={stops.length >= 20}
          onPress={() => {
            // In the middle of the last stretch.
            const [before, last] = stops.slice(-2) as [Stop, Stop]
            const middle = { at: (before.at + last.at) / 2, value: (before.value + last.value) / 2 }
            focusNext(add)
            onChange({ kind: 'linear', stops: [...stops.slice(0, -1), middle, last] })
          }}
        >
          <Plus size={16} aria-hidden />
          {add}
        </Button>
      </div>
    </div>
  )
}
