'use client'

import { Redo2, RotateCcw, Undo2 } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { useStore } from 'zustand'
import { Button } from '@/components/ui/button'
import { IconButton } from '@/components/ui/icon-button'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Select } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { chooseRule } from '@/engines/css/choose'
import { declarationsFor } from '@/engines/css/source'
import { drawingOf } from './drawings'
import { connectPreview, SANDBOX } from '@/engines/preview/client'
import type { FrameElement, Show } from '@/engines/preview/messages'
import { newStep, redoable, undoable, type ExperimentStore } from '@/stores/experiment'
import { usePreferences } from '@/stores/preferences'
import {
  BenchContext,
  useBench,
  useExperiment,
  usePick,
  useSource,
  type Clicks,
  type Side,
  type View,
} from './context'

/** Properties of a flex item. Their explanation needs to know about the other items on the line. */
const SHARED = [
  'flex',
  'flex-grow',
  'flex-shrink',
  'flex-basis',
  'align-self',
  'order',
  'min-width',
  'margin-left',
]

/** Experiments whose explanation needs the grid that the target is or is in. */
const GRID = /grid|place-|justify-(items|self)/

/** Shown in the Computed tab, and needed to measure free space. */
export const COMPUTED = [
  'display',
  'position',
  'box-sizing',
  'width',
  'height',
  'min-width',
  'max-width',
  'min-height',
  'max-height',
  'aspect-ratio',
  'padding',
  'margin',
  'border-width',
  'border-style',
  'border-radius',
  'color',
  'background-color',
  'font-size',
  'font-weight',
  'line-height',
  'text-align',
  'flex-direction',
  'flex-wrap',
  'justify-content',
  'align-items',
  'align-content',
  'align-self',
  'flex-grow',
  'flex-shrink',
  'flex-basis',
  'order',
  'column-gap',
  'row-gap',
  'grid-template-columns',
  'grid-template-rows',
  'overflow',
  'object-fit',
  'direction',
  'writing-mode',
]

/** What two sides can differ in without a box that is anywhere else. Asked for in the Arena only. */
export const HIDDEN = [
  'object-position',
  'opacity',
  'transition-property',
  'transition-duration',
  'animation-name',
  'animation-duration',
  'container-type',
]

export const elementName = ({ tag, className }: FrameElement) =>
  [tag, ...className.split(/\s+/).filter(Boolean)].join('.')

/** A narrower page than there is room for, and how wide it could be. */
type Narrow = { width: number; most: number }

/** One preview, or two of the same size while comparing. */
export function Preview({ bar }: { bar?: ReactNode }) {
  const bench = useBench()
  const [narrow, setNarrow] = useState<Narrow>()
  const { stores, side } = bench
  const { a, b } = stores
  return (
    <section
      aria-label="Preview"
      className="bench @container flex flex-col border-t border-line bg-bench"
    >
      <div
        className={
          b
            ? 'grid min-h-0 flex-1 max-md:*:[grid-area:1/1] @3xl:grid-cols-2 md:@max-3xl:grid-rows-2'
            : 'flex min-h-0 flex-1 flex-col'
        }
      >
        <BenchContext value={{ ...bench, store: a }}>
          <Frame
            name={b && 'A'}
            width={narrow?.width}
            isActive={side === 'a'}
            onPick={() => bench.setSide('a')}
          />
        </BenchContext>
        {b && (
          <BenchContext value={{ ...bench, store: b }}>
            <Frame
              name="B"
              width={narrow?.width}
              isActive={side === 'b'}
              onPick={() => bench.setSide('b')}
            />
          </BenchContext>
        )}
      </div>
      <Bar narrow={narrow} setNarrow={setNarrow} more={bar} />
    </section>
  )
}

/** On a phone there is room for one, so the other waits behind it, with the same width. */
function Frame({
  name,
  width,
  isActive,
  onPick,
}: {
  name?: string
  width?: number
  isActive: boolean
  onPick: () => void
}) {
  const { store, scene, experiment, properties, xray, view, focus, clicks, arena } = useBench()
  const follow = clicks !== undefined
  const all = arena !== undefined
  const target = useExperiment((state) => state.target)
  const hovered = useExperiment((state) => state.hovered)
  const { html, css } = useSource()
  const selected = useExperiment((state) => state.selected)
  const layout = useExperiment((state) => state.measurement?.layout)
  const turnedOff = usePreferences((state) => state.hidden)
  // As text, so that turning off a part of another view changes nothing here.
  const hidden = turnedOff
    .filter((one) => one.startsWith(`${drawingOf(view, layout)}:`))
    .map((one) => one.split(':')[1])
    .join()
  const frame = useRef<HTMLIFrameElement>(null)
  const connection = useRef<ReturnType<typeof connectPreview>>(null)
  const [lost, setLost] = useState(false)
  const select = usePick()
  const pick = useEffectEvent((path: string) => {
    select(path)
    onPick()
  })

  useEffect(() => {
    const connected = connectPreview(frame.current!, {
      onMeasured: (next, { html, css }) => {
        setLost(false)
        if (next.lens) store.setState({ incomplete: false })
        store.setState(({ measurement, target, wanted }) => {
          // The same list again, so that the choice of elements is not built anew for every change.
          const elements = measurement?.elements
          const same = JSON.stringify(elements) === JSON.stringify(next.elements)
          const chosen = (follow && chooseRule(next, css, wanted ?? undefined)) || target
          return {
            measurement: {
              ...next,
              elements: same && elements ? elements : next.elements,
              // It was measured with the declarations of another rule. The next answer has the right ones.
              overridden: chosen === target ? next.overridden : [],
            },
            measured: { html, css },
            target: chosen,
          }
        })
      },
      onPicked: (path) => pick(path),
      onScrolled: (x, y) => store.setState({ scrolled: { x, y } }),
      onMissing: () => store.setState({ incomplete: true }),
      onLost: () => setLost(true),
    })
    connection.current = connected
    store.setState({ frame: connected })
    return () => {
      store.setState({ frame: undefined })
      connected.disconnect()
    }
  }, [store, follow])

  useEffect(() => connection.current?.hover(hovered), [hovered])

  useEffect(() => {
    const show: Show = {
      base: scene.base,
      html,
      css,
      target,
      follow,
      clicks,
      all,
      selected,
      xray: xray ? view : null,
      focus: view === 'cascade' ? focus : undefined,
      hidden: hidden ? hidden.split(',') : [],
      around:
        follow ||
        SHARED.includes(experiment.property) ||
        GRID.test(experiment.property + experiment.css),
      properties: [
        ...new Set([
          ...COMPUTED,
          experiment.property,
          ...(follow ? properties.map((one) => one.property) : []),
          ...(all ? HIDDEN : []),
        ]),
      ],
      declarations: declarationsFor(css, target).map(({ property, value }) => ({
        name: property,
        value,
      })),
    }
    connection.current?.show(show)
  }, [
    scene,
    experiment,
    properties,
    html,
    css,
    target,
    selected,
    xray,
    view,
    focus,
    hidden,
    follow,
    clicks,
    all,
  ])

  return (
    <div
      role={name && 'group'}
      aria-label={name && `Preview ${name}`}
      className={`flex min-h-0 min-w-0 flex-1 flex-col ${isActive ? '' : 'max-md:invisible'}`}
    >
      {name && (
        <p className="px-4 pt-2 font-medium max-md:hidden">
          {name}
          {arena && `: ${arena.names[name === 'A' ? 'a' : 'b']}`}
          {(isActive || arena?.both) && (
            <span className="font-normal text-fg-2">
              , {arena?.both ? 'changed together' : 'the one you are changing'}
            </span>
          )}
        </p>
      )}
      <div className="grid min-h-0 flex-1 grid-cols-[2.5rem_minmax(0,1fr)] grid-rows-[1.5rem_minmax(0,1fr)] p-4 pl-0 pt-1 max-md:block max-md:p-2">
        <Ruler axis="x" />
        <Ruler axis="y" />
        <div
          style={{ maxWidth: width }}
          className="relative col-start-2 row-start-2 max-h-[34rem] min-h-0 max-md:h-full"
        >
          {/* connectPreview loads it: content must never arrive before the page is listening. */}
          <iframe
            ref={frame}
            title={`Preview${name ? ` ${name}` : ''}: ${scene.title}`}
            sandbox={SANDBOX}
            className="block size-full bg-surface-1"
          />
          {lost && (
            <div
              role="alert"
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface-1 p-4 text-center"
            >
              <p className="max-w-[44ch]">
                The preview stopped answering. The HTML or CSS may be too much for it. Your work is
                still here.
              </p>
              <Button
                onPress={() => {
                  setLost(false)
                  connection.current?.restart()
                }}
              >
                Restart the preview
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/** Marks every 100px of the page inside the frame, so it moves when that page scrolls. */
function Ruler({ axis }: { axis: 'x' | 'y' }) {
  const across = axis === 'x'
  const size = useExperiment((state) => state.measurement?.[across ? 'width' : 'height'] ?? 0)
  const scroll = useExperiment((state) => state.measurement?.scroll[axis] ?? 0)
  const first = Math.floor(scroll / 100)
  const marks = Array.from({ length: Math.ceil(size / 100) + 1 }, (_, index) => first + index)
  const ticks = `repeating-linear-gradient(to ${across ? 'right' : 'bottom'}, var(--control) 0 1px, transparent 1px 10px)`
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden font-mono text-label text-fg-2 max-md:hidden ${across ? 'col-start-2 row-start-1' : 'col-start-1 row-start-2'}`}
      style={across ? { width: size } : { height: size }}
    >
      <div
        className={`absolute ${across ? 'bottom-1 h-1' : 'right-1 w-1'}`}
        style={{
          background: ticks,
          [across ? 'left' : 'top']: -(scroll % 10),
          ...(across ? { width: size + 10 } : { height: size + 10 }),
        }}
      />
      {marks.map((mark) => (
        <span
          key={mark}
          className={`absolute border-control ${across ? 'bottom-1 h-4 border-l pl-1 leading-none' : 'right-1 h-4 border-t pr-2 pt-0.5 leading-none'}`}
          style={{ [across ? 'left' : 'top']: mark * 100 - scroll }}
        >
          {mark * 100}
        </span>
      ))}
    </div>
  )
}

// Each part of the bar reads only what it shows. Drawing all of it for every change was slow.

function ElementSelect() {
  const pick = usePick()
  const elements = useExperiment((state) => state.measurement?.elements)
  const path = useExperiment((state) => state.measurement?.selected?.path)
  return (
    <Select
      label="Selected element"
      hideLabel
      code
      value={path ?? ''}
      options={(elements ?? []).map((element) => ({
        value: element.path,
        label: elementName(element) + (element.text && ` “${element.text}”`),
      }))}
      onChange={pick}
      isDisabled={path === undefined}
    />
  )
}

function Size() {
  const rect = useExperiment((state) => state.measurement?.selected?.rect)
  return (
    rect && (
      <p className="mr-auto whitespace-nowrap font-mono text-measure max-sm:hidden">
        <span className="sr-only">Size on screen: </span>
        {Math.round(rect.width * 10) / 10} × {Math.round(rect.height * 10) / 10}px
      </p>
    )
  )
}

export const isChanged = ({
  history: { present },
  initial,
}: ReturnType<ExperimentStore['getState']>) =>
  present.html !== initial.html || present.css !== initial.css

function Steps() {
  const { steps } = useBench()
  const [first, second = first] = steps as [ExperimentStore, ExperimentStore?]
  // Each reads all of them, and is asked again when either changes.
  const canUndo = () => undoable(steps).length > 0
  const canRedo = () => redoable(steps).length > 0
  const undo = [useStore(first, canUndo), useStore(second, canUndo)].some(Boolean)
  const redo = [useStore(first, canRedo), useStore(second, canRedo)].every(Boolean)
  const changed = [useStore(first, isChanged), useStore(second, isChanged)].some(Boolean)
  return (
    <div className="ml-auto flex shrink-0">
      <IconButton
        icon={Undo2}
        label="Undo"
        onPress={() => undoable(steps).forEach((one) => one.getState().undo())}
        isDisabled={!undo}
      />
      <IconButton
        icon={Redo2}
        label="Redo"
        onPress={() => redoable(steps).forEach((one) => one.getState().redo())}
        isDisabled={!redo}
      />
      <IconButton
        icon={RotateCcw}
        label="Reset"
        onPress={() => {
          const step = newStep()
          for (const one of steps) one.getState().reset(step)
        }}
        isDisabled={!changed}
      />
    </div>
  )
}

function Views() {
  const { view, setView } = useBench()
  const layout = useExperiment((state) => state.measurement?.layout)
  return (
    <Select<View>
      label="Show"
      inline
      // Without a container around it, the element has only its layers.
      value={view === 'items' && !layout ? 'box' : view}
      options={[
        { value: 'box', label: 'Box' },
        ...(layout
          ? [{ value: 'items', label: layout === 'grid' ? 'Grid' : 'Flex' } as const]
          : []),
        { value: 'position', label: 'Position' },
        { value: 'stacking', label: 'Stacking' },
        { value: 'cascade', label: 'Cascade' },
        { value: 'overflow', label: 'Overflow' },
        { value: 'responsive', label: 'Responsive' },
      ]}
      onChange={setView}
    />
  )
}

const LEAST = 240

function Width({ narrow, setNarrow }: { narrow: Narrow; setNarrow: (next: Narrow) => void }) {
  return (
    <div className="w-full max-w-md">
      <Slider
        label="Preview width"
        unit="px"
        value={narrow.width}
        min={LEAST}
        max={narrow.most}
        onChange={(width) => setNarrow({ ...narrow, width })}
      />
    </div>
  )
}

function Bar({
  narrow,
  setNarrow,
  more,
}: {
  narrow: Narrow | undefined
  setNarrow: (next: Narrow | undefined) => void
  more: ReactNode
}) {
  const { store, stores, side, setSide, compare, clicks, setClicks, arena, xray, setXray } =
    useBench()
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line bg-bg px-4 py-2 max-md:border-b max-md:px-2">
      <div className="min-w-0 flex-1 md:max-w-72">
        <ElementSelect />
      </div>
      <Size />
      <Steps />
      <div
        className={`relative flex w-full flex-wrap items-center gap-x-5 gap-y-1 ${
          // One row that scrolls sideways, or on a phone the bar would leave no room for the preview.
          arena
            ? 'max-md:-mx-1 max-md:flex-nowrap max-md:overflow-x-auto max-md:whitespace-nowrap max-md:p-1 max-md:*:shrink-0'
            : ''
        }`}
      >
        {more}
        {clicks && (
          <SegmentedControl<Clicks>
            label="A click in the preview"
            value={clicks}
            options={[
              { value: 'select', label: 'Click to select' },
              { value: 'use', label: 'Click to use' },
            ]}
            onChange={setClicks}
          />
        )}
        <Switch isSelected={xray} onChange={setXray}>
          X-Ray
        </Switch>
        {xray && <Views />}
        {!arena && (
          <Switch
            isSelected={stores.b !== undefined}
            onChange={(on) => (on ? compare.start() : compare.stop())}
          >
            Compare
          </Switch>
        )}
        <Switch
          isSelected={narrow !== undefined}
          onChange={(on) => {
            // shortcut: how wide it can be is read here once. Turn it off and on after making the
            // panels smaller, or measure the space all the time if that turns out to confuse.
            const most = Math.max(LEAST, store.getState().measurement?.width ?? 0)
            setNarrow(on ? { width: Math.max(LEAST, Math.round(most / 2)), most } : undefined)
          }}
        >
          Set width
        </Switch>
        {stores.b && !arena && (
          <SegmentedControl<Side>
            label="Change"
            value={side}
            options={[
              { value: 'a', label: 'A' },
              { value: 'b', label: 'B' },
            ]}
            onChange={setSide}
          />
        )}
      </div>
      {narrow && <Width narrow={narrow} setNarrow={setNarrow} />}
    </div>
  )
}
