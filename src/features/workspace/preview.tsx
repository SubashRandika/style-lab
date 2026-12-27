'use client'

import { Redo2, RotateCcw, Undo2 } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { IconButton } from '@/components/ui/icon-button'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Select } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { declarationsFor } from '@/engines/css/source'
import { connectPreview, SANDBOX } from '@/engines/preview/client'
import type { FrameElement, Show } from '@/engines/preview/messages'
import { setXray, usePreferences } from '@/stores/preferences'
import { BenchContext, useBench, useExperiment, useSource, type Side } from './context'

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
  'line-height',
  'flex-direction',
  'flex-wrap',
  'justify-content',
  'align-items',
  'column-gap',
  'row-gap',
  'grid-template-columns',
  'overflow',
  'object-fit',
  'direction',
  'writing-mode',
]

export const elementName = ({ tag, className }: FrameElement) =>
  [tag, ...className.split(/\s+/).filter(Boolean)].join('.')

/** One preview, or two of the same size while comparing. */
export function Preview() {
  const bench = useBench()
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
          <Frame name={b && 'A'} isActive={side === 'a'} onPick={() => bench.setSide('a')} />
        </BenchContext>
        {b && (
          <BenchContext value={{ ...bench, store: b }}>
            <Frame name="B" isActive={side === 'b'} onPick={() => bench.setSide('b')} />
          </BenchContext>
        )}
      </div>
      <Bar />
    </section>
  )
}

/** On a phone there is room for one, so the other waits behind it, with the same width. */
function Frame({
  name,
  isActive,
  onPick,
}: {
  name?: string
  isActive: boolean
  onPick: () => void
}) {
  const { store, scene, experiment } = useBench()
  const { html, css } = useSource()
  const selected = useExperiment((state) => state.selected)
  const measurement = useExperiment((state) => state.measurement)
  const xray = usePreferences((state) => state.xray)
  const frame = useRef<HTMLIFrameElement>(null)
  const connection = useRef<ReturnType<typeof connectPreview>>(null)
  const [lost, setLost] = useState(false)
  const pick = useEffectEvent(onPick)

  useEffect(() => {
    connection.current = connectPreview(frame.current!, {
      onMeasured: (next, { html, css }) => {
        setLost(false)
        store.setState({ measurement: next, measured: { html, css } })
      },
      onPicked: (path) => {
        store.setState({ selected: path })
        pick()
      },
      onLost: () => setLost(true),
    })
    return () => connection.current?.disconnect()
  }, [store])

  useEffect(() => {
    const show: Show = {
      base: scene.base,
      html,
      css,
      target: scene.target,
      selected,
      xray: xray ? 'box' : null,
      properties: [...new Set([...COMPUTED, experiment.property])],
      declarations: declarationsFor(css, scene.target).map(({ property, value }) => ({
        name: property,
        value,
      })),
    }
    connection.current?.show(show)
  }, [scene, experiment, html, css, selected, xray])

  const { width = 0, height = 0, scroll = { x: 0, y: 0 } } = measurement ?? {}
  return (
    <div
      role={name && 'group'}
      aria-label={name && `Preview ${name}`}
      className={`flex min-h-0 min-w-0 flex-1 flex-col ${isActive ? '' : 'max-md:invisible'}`}
    >
      {name && (
        <p className="px-4 pt-2 font-medium max-md:hidden">
          {name}
          {isActive && <span className="font-normal text-fg-2">, the one you are changing</span>}
        </p>
      )}
      <div className="grid min-h-0 flex-1 grid-cols-[2.5rem_minmax(0,1fr)] grid-rows-[1.5rem_minmax(0,1fr)] p-4 pl-0 pt-1 max-md:block max-md:p-2">
        <Ruler axis="x" size={width} scroll={scroll.x} />
        <Ruler axis="y" size={height} scroll={scroll.y} />
        <div className="relative col-start-2 row-start-2 max-h-[34rem] min-h-0 max-md:h-full">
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
function Ruler({ axis, size, scroll }: { axis: 'x' | 'y'; size: number; scroll: number }) {
  const across = axis === 'x'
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

function Bar() {
  const { store, stores, side, setSide, compare } = useBench()
  const { undo, redo, reset } = store.getState()
  const { past, present, future } = useExperiment((state) => state.history)
  const initial = useExperiment((state) => state.initial)
  const measurement = useExperiment((state) => state.measurement)
  const xray = usePreferences((state) => state.xray)
  const rect = measurement?.selected?.rect
  const changed = present.html !== initial.html || present.css !== initial.css
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line bg-bg px-4 py-2 max-md:border-b max-md:px-2">
      <div className="min-w-0 flex-1 md:max-w-72">
        <Select
          label="Selected element"
          hideLabel
          code
          value={measurement?.selected?.path ?? ''}
          options={(measurement?.elements ?? []).map((element) => ({
            value: element.path,
            label: elementName(element) + (element.text && ` “${element.text}”`),
          }))}
          onChange={(selected) => store.setState({ selected })}
          isDisabled={!measurement?.selected}
        />
      </div>
      {rect && (
        <p className="mr-auto whitespace-nowrap font-mono text-measure max-sm:hidden">
          <span className="sr-only">Size on screen: </span>
          {Math.round(rect.width * 10) / 10} × {Math.round(rect.height * 10) / 10}px
        </p>
      )}
      <div className="ml-auto flex shrink-0">
        <IconButton icon={Undo2} label="Undo" onPress={undo} isDisabled={past.length === 0} />
        <IconButton icon={Redo2} label="Redo" onPress={redo} isDisabled={future.length === 0} />
        <IconButton icon={RotateCcw} label="Reset" onPress={reset} isDisabled={!changed} />
      </div>
      <div className="flex w-full items-center gap-x-5">
        <Switch isSelected={xray} onChange={setXray}>
          X-Ray
        </Switch>
        <Switch
          isSelected={stores.b !== undefined}
          onChange={(on) => (on ? compare.start() : compare.stop())}
        >
          Compare
        </Switch>
        {stores.b && (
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
    </div>
  )
}
