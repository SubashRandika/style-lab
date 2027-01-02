'use client'

import {
  Fragment,
  lazy,
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Button } from '@/components/ui/button'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Select } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { chooseRule } from '@/engines/css/choose'
import { pickedWith } from '@/engines/css/picking'
import { declarationsFor } from '@/engines/css/source'
import { drawingOf } from './drawings'
import { connectPreview, SANDBOX } from '@/engines/preview/client'
import type { FrameElement, Measurement, Show } from '@/engines/preview/messages'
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
import { HistoryButtons } from './history-buttons'

// Only once somebody asks for another width, because a slider is a lot of code.
const Slider = lazy(() =>
  import('@/components/ui/slider').then((file) => ({ default: file.Slider })),
)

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
export function Preview({ bar, hasDock }: { bar?: ReactNode; hasDock: boolean }) {
  const bench = useBench()
  const [narrow, setNarrow] = useState<Narrow>()
  const { stores, side } = bench
  const { a, b } = stores
  return (
    <section aria-label="Preview" className="bench @container flex min-w-0 flex-col">
      <Bar narrow={narrow} setNarrow={setNarrow} more={bar} hasDock={hasDock} />
      <div
        className={
          b
            ? 'grid min-h-0 flex-1 gap-x-4 max-md:*:[grid-area:1/1] @2xl:grid-cols-2 md:@max-2xl:grid-rows-2'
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
  const {
    store,
    scene,
    experiment,
    properties,
    xray,
    view,
    focus,
    clicks,
    arena,
    stage,
    language,
  } = useBench()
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
  /** What was written, for what the preview was given last. */
  const written = useRef({ html, css })
  const held = stage?.motion !== undefined
  const read = useEffectEvent((next: Measurement) => stage?.read?.(next) ?? next)
  const select = usePick()
  const pick = useEffectEvent((path: string) => {
    select(path)
    onPick()
  })

  useEffect(() => {
    const connected = connectPreview(frame.current!, {
      onMeasured: (measured) => {
        const next = read(measured)
        const { html, css } = written.current
        setLost(false)
        if (next.lens) store.setState({ incomplete: false })
        store.setState(({ measurement, target, wanted }) => {
          // The same list again, so that the choice of elements is not built anew for every change.
          const elements = measurement?.elements
          const same = JSON.stringify(elements) === JSON.stringify(next.elements)
          const chosen = (follow && chooseRule(next, css, wanted ?? undefined, held)) || target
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
      onMoved: (motion) => store.setState({ motion }),
      onMissing: () => store.setState({ incomplete: true }),
      onLost: () => setLost(true),
    })
    connection.current = connected
    store.setState({ frame: connected })
    return () => {
      store.setState({ frame: undefined })
      connected.disconnect()
    }
  }, [store, follow, held])

  useEffect(() => connection.current?.hover(hovered), [hovered])

  useEffect(() => {
    const changed = stage?.change?.({ html, css })
    written.current = { html, css }
    const show: Show = {
      base: scene.base + (changed ? `\n${changed.base}` : ''),
      html: changed?.html ?? html,
      css: changed?.css ?? css,
      queries: stage?.Around && true,
      motion: stage?.motion,
      language,
      pick: language === 'matches' ? pickedWith(css) : undefined,
      target: stage?.select?.(target) ?? target,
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
    stage,
    language,
  ])

  const Around = stage?.Around ?? Fragment
  return (
    <div
      role={name && 'group'}
      aria-label={name && `Preview ${name}`}
      className={`flex min-h-0 min-w-0 flex-1 flex-col ${name === 'B' ? 'isolate overflow-clip bg-mat' : ''} ${isActive ? '' : 'max-md:invisible'}`}
    >
      {name && (
        <p className="pt-2 pl-10 font-medium max-md:hidden">
          {name}
          {arena && `: ${arena.names[name === 'A' ? 'a' : 'b']}`}
          {(isActive || arena?.both) && (
            <span className="font-normal">
              , {arena?.both ? 'changed together' : 'the one you are changing'}
            </span>
          )}
        </p>
      )}
      <div className="relative grid min-h-0 flex-1 grid-cols-[2.5rem_minmax(0,1fr)] grid-rows-[1.5rem_minmax(0,1fr)] pt-1 max-md:block max-md:pt-2">
        {/* The page can be drawn smaller than it is, and then they would not fit. */}
        {!stage?.Around && <Ruler axis="x" />}
        {!stage?.Around && <Ruler axis="y" />}
        <div
          style={{ maxWidth: width }}
          className="mat-lines relative col-start-2 row-start-2 max-h-[34rem] min-h-0 max-md:h-full"
        >
          {/* connectPreview loads it: content must never arrive before the page is listening. */}
          <Around>
            <iframe
              ref={frame}
              title={`Preview${name ? ` ${name}` : ''}: ${scene.title}`}
              sandbox={SANDBOX}
              className="paper block size-full bg-surface-1"
            />
          </Around>
          {lost && (
            <div
              role="alert"
              className="panel absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center"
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
      // Placed in its cell, but without a say in its size: the preview has to be able to shrink.
      className={`absolute overflow-hidden font-mono text-tick text-fg-2 max-md:hidden ${across ? 'inset-y-0 left-0 col-start-2 col-end-3 row-start-1 row-end-2' : 'inset-x-0 top-0 col-start-1 col-end-2 row-start-2 row-end-3'}`}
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
    // As wide as most sizes from the start, so that nothing beside it moves.
    <p className="min-w-[15ch] whitespace-nowrap font-mono text-measure max-sm:hidden">
      {rect && (
        <>
          <span className="sr-only">Size on screen: </span>
          {Math.round(rect.width * 10) / 10} × {Math.round(rect.height * 10) / 10}px
        </>
      )}
    </p>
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
      <Suspense>
        <Slider
          label="Preview width"
          unit="px"
          value={narrow.width}
          min={LEAST}
          max={narrow.most}
          onChange={(width) => setNarrow({ ...narrow, width })}
        />
      </Suspense>
    </div>
  )
}

/** On a phone these wait behind "More", which leaves room for the preview. */
export const FOLDED = 'contents max-md:hidden max-md:group-data-more/bar:contents'

function Bar({
  narrow,
  setNarrow,
  more,
  hasDock,
}: {
  narrow: Narrow | undefined
  setNarrow: (next: Narrow | undefined) => void
  more: ReactNode
  hasDock: boolean
}) {
  const { store, stores, side, setSide, compare, clicks, setClicks, arena, stage, xray, setXray } =
    useBench()
  const [open, setOpen] = useState(false)
  return (
    <div
      data-more={open || undefined}
      className="group/bar panel flex flex-wrap items-center gap-x-5 gap-y-1 rounded-panel px-4 py-1.5 max-md:gap-x-3 max-md:px-2"
    >
      {/* A basis, so that the bar does not get a second row when the name of the element arrives. */}
      <div className="flex min-w-0 grow basis-68 items-center gap-x-3 max-md:basis-28 sm:max-w-96">
        <div className="min-w-0 flex-1">
          <ElementSelect />
        </div>
        <Size />
      </div>
      <div className="relative flex flex-wrap items-center gap-x-5 gap-y-1 max-md:contents">
        {more}
        {clicks && (
          <div className={FOLDED}>
            <SegmentedControl<Clicks>
              label="A click in the preview"
              value={clicks}
              options={[
                { value: 'select', label: 'Click to select' },
                { value: 'use', label: 'Click to use' },
              ]}
              onChange={setClicks}
            />
          </div>
        )}
        <Switch isSelected={xray} onChange={setXray}>
          X-Ray
        </Switch>
        <div className="md:hidden">
          <Button variant="quiet" isExpanded={open} onPress={() => setOpen(!open)}>
            More
          </Button>
        </div>
        <div className={FOLDED}>
          {xray && <Views />}
          {!stage?.Around && (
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
          )}
          {!arena && !stage && (
            <Switch
              isSelected={stores.b !== undefined}
              onChange={(on) => (on ? compare.start() : compare.stop())}
            >
              Compare
            </Switch>
          )}
        </div>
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
      {narrow && (
        <div className={FOLDED}>
          <Width narrow={narrow} setNarrow={setNarrow} />
        </div>
      )}
      {!hasDock && <HistoryButtons />}
    </div>
  )
}
