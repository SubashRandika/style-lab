'use client'

import { ChevronRight, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { NumberField } from '@/components/ui/field'
import { IconButton } from '@/components/ui/icon-button'
import { Select } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { NEW_VALUES } from '@/content/motion/values'
import {
  addStep,
  keyframesOf,
  moveStep,
  removeStep,
  stepRule,
  type Keyframes,
} from '@/engines/css/keyframes'
import { splitList } from '@/engines/css/lists'
import { addAnimation, addTransition, placeOf, readTime } from '@/engines/css/moves'
import { browserAccepts, removeValue, writeValue } from '@/engines/css/source'
import type { Move } from '@/engines/preview/messages'
import { useBench, useExperiment } from '@/features/workspace/context'
import { ControlGroup } from '@/features/workspace/controls'
import { useNextFocus } from '@/features/workspace/next-focus'
import { Section } from '@/features/workspace/section'
import { usePreferences } from '@/stores/preferences'
import { useMove, useMoveName, useMoveValues, usePlay } from './moves'
import { StepValue } from './step-value'

/** Everything about the movement that is chosen in the timeline, and a way to add another one. */
export function MotionPanel() {
  const move = useMove()
  const nameOf = useMoveName()
  const measured = useExperiment((state) => state.measurement !== undefined)
  if (!measured) return null
  return (
    <>
      <Section title={move ? 'Movement' : 'No movement'}>
        <ControlGroup>
          {move ? (
            <>
              <p className="mb-3 text-fg-2">
                The {move.kind} <span className="font-mono text-fg">{move.name}</span> of{' '}
                <span className="font-mono text-fg">{nameOf(move)}</span>. Choose another one in the
                timeline.
              </p>
              <Settings move={move} />
            </>
          ) : (
            <p>The selected element does not move here.</p>
          )}
          <Add move={move} />
        </ControlGroup>
      </Section>
      {move?.kind === 'animation' && <Steps move={move} />}
    </>
  )
}

const label = (value: string) => ({ value, label: value })
const directions = ['normal', 'reverse', 'alternate', 'alternate-reverse'].map(label)
const fills = ['none', 'forwards', 'backwards', 'both'].map(label)
const states = ['running', 'paused'].map(label)
const compositions = ['replace', 'add', 'accumulate'].map(label)
const timelines = ['auto', 'scroll()', 'view()'].map(label)
const behaviors = ['normal', 'allow-discrete'].map(label)
/** Those that a transition is mostly for. */
const COMMON = [
  'opacity',
  'translate',
  'scale',
  'rotate',
  'transform',
  'background-color',
  'color',
  'box-shadow',
  'visibility',
  'all',
]
const grid = 'grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] items-end gap-3'

function Settings({ move }: { move: Move }) {
  const { css, reachable, valueOf, write, drag, settle, remove } = useMoveValues(move)
  const all = usePreferences((state) => state.mode !== 'explorer')
  const { kind } = move
  if (!placeOf(move))
    return (
      <p>
        A shorthand in the code stands for this property, so there is no entry of its own to change.
        Change it in the code.
      </p>
    )
  if (!reachable)
    return (
      <p>
        Its rule is inside another one, such as @media or @supports, or it is in the HTML. These
        controls do not reach it. Change it in the code.
      </p>
    )
  const time = (name: 'duration' | 'delay') => {
    const property = `${kind}-${name}`
    const value = readTime(valueOf(property))
    if (value === undefined)
      return (
        <p>
          <span className="font-mono">{property}</span>{' '}
          <code className="font-mono text-fg-2">{valueOf(property)}</code>
        </p>
      )
    return (
      <Slider
        label={property}
        code
        unit="ms"
        value={value}
        // A delay below 0 starts in the middle.
        min={name === 'duration' ? 0 : Math.min(-1000, value)}
        max={Math.max(kind === 'animation' && name === 'duration' ? 5000 : 2000, value)}
        step={10}
        onChange={(next) => drag(property, `${next}ms`)}
        onChangeEnd={settle}
      />
    )
  }
  const choice = (name: string, options: { value: string; label: string }[]) => {
    const property = `${kind}-${name}`
    const value = valueOf(property) ?? options[0]!.value
    return (
      <Select
        label={property}
        code
        value={value}
        options={options.some((one) => one.value === value) ? options : [...options, label(value)]}
        onChange={(next) => write(property, next)}
      />
    )
  }
  const names = [...new Set(keyframesOf(css).map(({ name }) => name))].map(label)
  const rounds = valueOf('animation-iteration-count') ?? '1'
  const supports = (property: string) => browserAccepts(property, 'initial')
  return (
    <div className="flex flex-col gap-3">
      {!move.scrolls && time('duration')}
      {!move.scrolls && time('delay')}
      {kind === 'transition' ? (
        <div className={grid}>
          {choice('property', COMMON.map(label))}
          {all && supports('transition-behavior') && choice('behavior', behaviors)}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            {rounds !== 'infinite' && (
              <div className="w-56 font-mono">
                <NumberField
                  label="animation-iteration-count"
                  value={Number(rounds)}
                  minValue={0}
                  step={0.5}
                  onChange={(next) =>
                    !Number.isNaN(next) && write('animation-iteration-count', String(next))
                  }
                />
              </div>
            )}
            <Switch
              isSelected={rounds === 'infinite'}
              onChange={(on) => write('animation-iteration-count', on ? 'infinite' : '1')}
            >
              Without an end
            </Switch>
          </div>
          <div className={grid}>
            {choice('name', names)}
            {choice('direction', directions)}
            {choice('fill-mode', fills)}
            {all && choice('play-state', states)}
            {all && supports('animation-composition') && choice('composition', compositions)}
            {(all || css.includes('animation-timeline')) &&
              supports('animation-timeline') &&
              choice('timeline', timelines)}
          </div>
          {!supports('animation-timeline') && (
            <p className="text-fg-2">
              This browser cannot let an animation follow scrolling, so an example about that stays
              at its end here.
            </p>
          )}
        </>
      )}
      <div>
        <Button onPress={remove}>
          <Trash2 size={16} aria-hidden />
          Remove this {kind}
        </Button>
      </div>
    </div>
  )
}

/** Goes into the rule that every other control of the Studio changes as well. */
function Add({ move }: { move: Move | undefined }) {
  const { store } = useBench()
  const target = useExperiment((state) => state.target)
  const names =
    move?.kind === 'transition' && !move.pseudo ? listOf(move, 'transition-property') : ''
  const running = move?.kind === 'animation' && !move.pseudo ? listOf(move, 'animation-name') : ''
  const add = (change: (css: string) => string | undefined) => {
    const next = change(store.getState().history.present.css)
    if (next !== undefined) store.getState().edit({ css: next })
  }
  const [added, setAdded] = useState<string>()
  return (
    <div className="mt-4 flex flex-col gap-2 border-t border-line pt-3">
      <p className="text-fg-2">
        Added to <code className="font-mono text-fg">{target}</code>.
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <Select
          label="Add a transition for"
          value=""
          options={[
            { value: '', label: 'Choose a property' },
            ...COMMON.filter((one) => !splitList(names).includes(one)).map(label),
          ]}
          onChange={(property) => {
            if (!property) return
            add((css) => addTransition(css, target, property, names))
            setAdded(property)
          }}
        />
        <Button onPress={() => add((css) => addAnimation(css, target, running))}>
          <Plus size={16} aria-hidden />
          Add an animation
        </Button>
      </div>
      <p role="status" className="empty:hidden">
        {added && (
          <>
            The transition for <span className="font-mono">{added}</span> is in the code. It shows
            in the timeline once the element has another value in its other state.
          </>
        )}
      </p>
    </div>
  )
}
const listOf = (move: Move, property: string) => new Map(move.lists).get(property) ?? ''

/** The steps of the @keyframes, in the order of time. */
function Steps({ move }: { move: Move }) {
  const { store } = useBench()
  const play = usePlay()
  const css = useExperiment((state) => state.history.present.css)
  const at = useExperiment((state) => state.motion?.at ?? 0)
  const { box, focusNext } = useNextFocus()
  const [open, setOpen] = useState<number>()
  const block = keyframesOf(css).findLast(({ name }) => name === move.name)
  if (!block) return null
  const { name } = block
  const places = placesOf(block)
  const edit = (next: string | undefined, key?: string) => {
    if (next !== undefined) store.getState().edit({ css: next }, key)
  }
  const now = () => store.getState().history.present.css
  const settle = () => store.getState().settle()
  const { delay, duration } = move
  // The moment of the timeline, as a place in one round.
  const within = duration ? Math.max(0, at - delay) / duration : 0
  const here = Math.round((within > 1 ? within % 1 : within) * 100)
  const taken = new Set(places.map((one) => one.at))
  // The closest place that has no step yet.
  const free = Array.from({ length: 101 }, (_, place) => place)
    .filter((place) => !taken.has(place))
    .sort((a, b) => Math.abs(a - here) - Math.abs(b - here))[0]
  return (
    <Section title={`Steps of ${name}`}>
      <ControlGroup>
        <div ref={box}>
          <ol>
            {places.map(({ at, index, place }, order) => {
              const step = block.steps[index]!
              const isOpen = open === order
              const rule = stepRule(name, step.selector)
              const others = step.at.length - 1
              return (
                <li key={order} className="border-t border-line">
                  <div className="flex items-center">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => {
                        setOpen(isOpen ? undefined : order)
                        // The preview shows the step that is about to change.
                        if (!isOpen && duration && !move.scrolls)
                          play({ playing: false, at: Math.max(0, delay) + (duration * at) / 100 })
                      }}
                      className="flex min-h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 text-left -outline-offset-2 hover:bg-surface-2 pointer-coarse:min-h-11"
                    >
                      <ChevronRight
                        size={16}
                        aria-hidden
                        className={`shrink-0 text-fg-2 transition-transform ${isOpen ? 'rotate-90' : ''}`}
                      />
                      <span className="shrink-0 font-mono">{at}%</span>
                      <span className="ml-auto min-w-0 truncate pl-3 font-mono text-fg-2">
                        {step.declarations.map((one) => `${one.property}: ${one.value}`).join('; ')}
                      </span>
                    </button>
                    <IconButton
                      icon={Trash2}
                      label={`Remove the step at ${at}%`}
                      onPress={() => {
                        const [next] = [places[order + 1] ?? places[order - 1]]
                        focusNext(...(next ? [`Remove the step at ${next.at}%`] : []))
                        setOpen(undefined)
                        edit(removeStep(now(), name, index, place))
                      }}
                    />
                  </div>
                  {isOpen && (
                    <div
                      role="group"
                      aria-label={`Step at ${at}%`}
                      className="flex flex-col gap-4 py-3 pl-6"
                    >
                      <Slider
                        label="Place"
                        unit="%"
                        value={at}
                        min={0}
                        max={100}
                        onChange={(to) => {
                          const next = moveStep(now(), name, index, place, to)
                          if (next === undefined) return
                          edit(next, `step-${name}`)
                          // It can have passed another step, and stays open in its new place.
                          const block = keyframesOf(next).findLast((one) => one.name === name)!
                          setOpen(placesOf(block).findIndex((one) => one.at === to))
                        }}
                        onChangeEnd={settle}
                      />
                      {others > 0 && (
                        <p className="text-fg-2">
                          These values are also for{' '}
                          {others === 1 ? 'one other place' : `${others} other places`}:{' '}
                          <span className="font-mono">{step.selector}</span>
                        </p>
                      )}
                      {step.declarations.map(({ property, value }) => (
                        <StepValue
                          key={property}
                          property={property}
                          value={value}
                          onDrag={(next) =>
                            edit(writeValue(now(), rule, property, next), `${rule}|${property}`)
                          }
                          onDragEnd={settle}
                          onChange={(next) => {
                            edit(
                              next === null
                                ? removeValue(now(), rule, property)
                                : writeValue(now(), rule, property, next),
                            )
                            settle()
                          }}
                        />
                      ))}
                      <Select
                        label="Add a property to this step"
                        value=""
                        options={[
                          { value: '', label: 'Choose one' },
                          ...Object.keys(NEW_VALUES)
                            .filter((one) => !step.declarations.some((has) => has.property === one))
                            .map(label),
                        ]}
                        onChange={(property) =>
                          property && edit(writeValue(now(), rule, property, NEW_VALUES[property]!))
                        }
                      />
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
          {free !== undefined && (
            <div className="border-t border-line pt-3">
              <Button
                onPress={() => {
                  const next = addStep(now(), name, free)
                  if (next === undefined) return
                  edit(next)
                  const block = keyframesOf(next).findLast((one) => one.name === name)!
                  setOpen(placesOf(block).findIndex((one) => one.at === free))
                }}
              >
                <Plus size={16} aria-hidden />
                Add a step at {free}%
              </Button>
            </div>
          )}
        </div>
      </ControlGroup>
    </Section>
  )
}

/** One entry for each place: a step such as "0%, 100%" has two. */
const placesOf = ({ steps }: Keyframes) =>
  steps
    .flatMap(({ at }, index) => at.map((one, place) => ({ at: one, index, place })))
    .sort((a, b) => a.at - b.at)
