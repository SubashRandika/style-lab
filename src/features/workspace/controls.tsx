'use client'

import { lazy, Suspense, useCallback, useDeferredValue, useState, type ReactNode } from 'react'
import { NumberField } from '@/components/ui/field'
import { Select } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import type { Control, PropertyInfo } from '@/content/experiments/schema'
import { browserAccepts, isComplete, readValue, splitValue } from '@/engines/css/source'
import { newStep } from '@/stores/experiment'
import { usePreferences } from '@/stores/preferences'
import { toHex } from './color'
import { useBench, useExperiment } from './context'

// Only a grid needs it, so its code loads with the first one that is opened.
const TrackEditor = lazy(() =>
  import('./track-editor').then((file) => ({ default: file.TrackEditor })),
)
const AreasEditor = lazy(() =>
  import('./areas-editor').then((file) => ({ default: file.AreasEditor })),
)

type ControlProps<T extends Control['type']> = {
  property: string
  control: Extract<Control, { type: T }>
  value: string | undefined
}

/** Three real flex items, arranged by the value beside them. */
function Glyph({ value }: { value: string }) {
  return (
    <span
      aria-hidden
      style={{ justifyContent: value }}
      className="flex h-4 w-20 shrink-0 gap-0.5 rounded-control border border-control p-0.5"
    >
      {[1, 2, 3].map((item) => (
        <span key={item} className="w-2.5 bg-control group-has-checked:bg-accent" />
      ))}
    </span>
  )
}

/** `after` runs when a value has been written. */
export function useWrite(property: string, after?: () => void) {
  const { writes } = useBench()
  const setValue = (property: string, value: string | null, key?: string) => {
    const step = newStep()
    for (const one of writes) one.getState().setValue(property, value, key, step)
  }
  const settle = () => writes.forEach((one) => one.getState().settle())
  return {
    write: (value: string | null) => {
      // Each row of a map of areas on its own line, so that the code looks like the page.
      setValue(property, value && value.replace(/"\s+"/g, '"\n    "'))
      settle()
      after?.()
    },
    /** For drags: many changes, one step to undo. Call settle at the end. */
    drag: (value: string) => {
      setValue(property, value, property)
      after?.()
    },
    settle,
  }
}

function Choices({
  property,
  control,
  value,
}: {
  property: string
  control: Pick<Extract<Control, { type: 'choice' }>, 'options'>
  value: string | undefined
}) {
  const { write } = useWrite(property)
  const explorer = usePreferences((state) => state.mode === 'explorer')
  const options = control.options.filter(
    (option) => !explorer || option.recommended || option.value === value,
  )
  return (
    <div role="radiogroup" aria-label={property} className="flex flex-col gap-0.5">
      {!options.some((option) => option.value === value) && (
        <p className="px-2 text-fg-2">
          {value === undefined ? (
            'Not set, so the browser uses its own default.'
          ) : (
            <>
              Set to <code className="font-mono">{value}</code> in the code.
            </>
          )}
        </p>
      )}
      {options.map((option) => (
        <label
          key={option.value}
          className="group relative flex cursor-pointer flex-col rounded-control px-2 py-1.5 hover:bg-surface-2 has-checked:bg-surface-2 has-checked:shadow-[inset_2px_0_var(--accent)] has-focus-visible:outline-2 has-focus-visible:outline-accent pointer-coarse:min-h-11"
        >
          <span className="flex items-center justify-between gap-3">
            <input
              type="radio"
              name={property}
              checked={option.value === value}
              onChange={() => write(option.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            <code className="font-mono">{option.value}</code>
            {property === 'justify-content' && <Glyph value={option.value} />}
          </span>
          <span className="text-fg-2">{option.note}</span>
        </label>
      ))}
    </div>
  )
}

const NOT_SET = 'not set'

function ChoiceSelect({ property, control, value }: ControlProps<'choice'>) {
  const { write } = useWrite(property)
  const values = control.options.map((option) => option.value)
  const all = [NOT_SET, ...values, ...(value && !values.includes(value) ? [value] : [])]
  return (
    <Select
      label={property}
      code
      value={value ?? NOT_SET}
      options={all.map((one) => ({ value: one, label: one }))}
      onChange={(next) => write(next === NOT_SET ? null : next)}
    />
  )
}

/** Its range grows for a typed value outside it, and stays grown so that a drag does not jump. */
function Range({
  property,
  unit,
  value,
  min,
  max,
  step,
}: {
  property: string
  unit: string
  value: number
  min: number
  max: number
  step: number
}) {
  const { drag, settle } = useWrite(property)
  const [range, setRange] = useState({ min, max })
  if (value < range.min || value > range.max)
    setRange({ min: Math.min(range.min, value), max: Math.max(range.max, value) })
  return (
    <Slider
      label={property}
      code
      unit={unit}
      value={value}
      {...range}
      step={step}
      onChange={(next) => drag(`${next}${unit}`)}
      onChangeEnd={settle}
    />
  )
}

const NUMBER = /^(-?[\d.]+)(px|%|rem)$/

function Length({ property, control, value, main }: ControlProps<'length'> & { main?: boolean }) {
  const { write } = useWrite(property)
  // 0 needs no unit.
  const [, digits, name] = NUMBER.exec(value === '0' ? '0px' : (value ?? '')) ?? []
  const unit = control.units.find((one) => one.unit === name)
  const units = control.units.map((one) => one.unit)
  const number = Number(digits)
  const mode = unit?.unit ?? value ?? NOT_SET
  const known: string[] = [...units, ...control.keywords]
  const options = [...(main ? [] : [NOT_SET]), ...known, ...(known.includes(mode) ? [] : [mode])]
  return (
    <div className="flex flex-col gap-2">
      {unit && (
        <Range
          key={unit.unit}
          property={property}
          unit={unit.unit}
          value={number}
          min={unit.min}
          max={unit.max}
          step={unit.step}
        />
      )}
      <Select
        label={unit ? `${property}, unit or keyword` : property}
        code
        value={mode}
        options={[...new Set(options)].map((one) => ({ value: one, label: one }))}
        onChange={(next) => {
          const chosen = control.units.find((one) => one.unit === next)
          write(next === NOT_SET ? null : chosen ? `${chosen.start}${chosen.unit}` : next)
        }}
      />
    </div>
  )
}

function Plain({ property, control, value }: ControlProps<'number'>) {
  const { min, max, step } = control
  // A shorthand can have set it as well, so the browser says what it uses.
  const used = useExperiment(({ measurement }) => measurement?.target?.computed[property])
  const initial = used && Number.isFinite(Number(used)) ? Number(used) : control.initial
  // Something like calc() or a variable. The slider would replace it, so say what it is.
  const other = value !== undefined && !/^-?[\d.]+$/.test(value)
  return (
    <div>
      <Range
        property={property}
        unit=""
        value={value === undefined || other ? initial : Number(value)}
        {...{ min, max, step }}
      />
      {(value === undefined || other) && (
        <p className="text-fg-2">
          {other ? (
            <>
              Set to <code className="font-mono">{value}</code> in the code.
            </>
          ) : (
            `Not set${initial === control.initial ? '' : ' on its own'}, so the browser uses ${used || initial}.`
          )}
        </p>
      )}
    </div>
  )
}

const sideNames = ['top', 'right', 'bottom', 'left'] as const

function Sides({ property, control, value }: ControlProps<'sides'>) {
  const { write } = useWrite(property)
  const parts = splitValue(value ?? '0')
  // One to four values stand for top, right, bottom and left.
  const [top = '0', right = top, bottom = top, left = right] = parts
  const sides = [top, right, bottom, left].map((side) =>
    side === '0' ? 0 : Number(/^(-?[\d.]+)px$/.exec(side)?.[1] ?? NaN),
  )
  const simple = sides.every((side) => !Number.isNaN(side))
  const equal = simple && sides.every((side) => side === sides[0])
  const [apart, setApart] = useState(false)
  if (!simple)
    return (
      <div>
        <p className="font-mono">{property}</p>
        <p className="mb-2 text-fg-2">
          Set to <code className="font-mono">{value}</code> in the code. These controls work in
          pixels.
        </p>
        <button
          type="button"
          onClick={() => write('16px')}
          className="cursor-pointer text-accent underline underline-offset-4 pointer-coarse:min-h-11"
        >
          Use 16px instead
        </button>
      </div>
    )
  return (
    <div className="flex flex-col gap-3">
      {equal && !apart ? (
        <Range property={property} unit="px" value={sides[0]!} {...control} />
      ) : (
        <div role="group" aria-label={property} className="grid grid-cols-2 gap-2">
          {sideNames.map((side, index) => (
            <NumberField
              key={side}
              label={`${property}-${side}`}
              unit="px"
              value={sides[index]!}
              step={control.step}
              onChange={(next) => {
                if (Number.isNaN(next)) return
                write(sides.map((old, at) => `${at === index ? next : old}px`).join(' '))
              }}
            />
          ))}
        </div>
      )}
      <Switch
        isSelected={equal && !apart}
        onChange={(together) => {
          setApart(!together)
          if (together && !equal) write(`${sides[0]}px`)
        }}
      >
        Same on every side
      </Switch>
    </div>
  )
}

function Color({ property, value }: ControlProps<'color'>) {
  const { drag, settle } = useWrite(property)
  const computed = useExperiment((state) => state.measurement?.target?.computed[property])
  return (
    <label className="flex min-h-8 flex-wrap items-center justify-between gap-3 pointer-coarse:min-h-11">
      <span>
        <span className="font-mono">{property}</span>
        <code className="block font-mono text-fg-2">{value ?? NOT_SET}</code>
      </span>
      {computed && (
        <input
          type="color"
          aria-label={property}
          value={toHex(computed)}
          onChange={(event) => drag(event.target.value)}
          onBlur={settle}
          className="h-8 w-20 cursor-pointer rounded-control border border-control bg-bg p-1 pointer-coarse:h-11"
        />
      )}
    </label>
  )
}

/** Whole layouts to choose from, and an editor for the parts of one. */
function Layouts({
  property,
  control,
  value,
  main,
}: ControlProps<'tracks' | 'areas'> & { main?: boolean }) {
  const explorer = usePreferences((state) => state.mode === 'explorer')
  const [chosen, setChosen] = useState<boolean>()
  const open = chosen ?? (main && !explorer)
  // Drawing the editor again is slow, so after a change made elsewhere it waits for the rest. Its own
  // changes show at once, and a key or pointer makes it catch up first, so that none works on old values.
  const { store } = useBench()
  const [own, setOwn] = useState<string>()
  const catchUp = useCallback(() => {
    const { history, target } = store.getState()
    setOwn(readValue(history.present.css, target, property))
  }, [store, property])
  const later = useDeferredValue(value)
  const shown = own === value ? value : later
  return (
    <div
      className="flex flex-col gap-2"
      onKeyDownCapture={catchUp}
      onPointerDownCapture={catchUp}
      onClickCapture={catchUp}
    >
      {main && control.layouts ? (
        <Choices property={property} control={{ options: control.layouts }} value={value} />
      ) : (
        <p>
          <span className="font-mono">{property}</span>
          <code className="block font-mono text-fg-2">{value ?? NOT_SET}</code>
        </p>
      )}
      <Switch isSelected={open} onChange={setChosen}>
        {control.type === 'areas'
          ? 'Edit the map'
          : `Edit each ${property.endsWith('rows') ? 'row' : 'column'}`}
      </Switch>
      <Suspense>
        {open &&
          (control.type === 'areas' ? (
            <AreasEditor property={property} value={shown} onWrite={catchUp} />
          ) : (
            <TrackEditor {...{ property, control }} value={shown} onWrite={catchUp} />
          ))}
      </Suspense>
    </div>
  )
}

export function PropertyControl({ info, main }: { info: PropertyInfo; main?: boolean }) {
  const { property, control } = info
  // Rendered on the server as well, where no browser can say what is valid. A browser that does not
  // have the property accepts nothing, but the control still shows what the code says.
  const accepts =
    typeof CSS === 'undefined' || !browserAccepts(property, 'initial') ? () => true : browserAccepts
  // Only its own value, so that changing one property does not draw every control again.
  const value = useExperiment(({ history, target }) =>
    readValue(history.present.css, target, property, accepts),
  )
  const props = { property, value }
  switch (control.type) {
    case 'choice': {
      const Choice = main ? Choices : ChoiceSelect
      return <Choice {...props} control={control} />
    }
    case 'length':
      return <Length {...props} control={control} main={main} />
    case 'number':
      return <Plain {...props} control={control} />
    case 'sides':
      return <Sides {...props} control={control} />
    case 'color':
      return <Color {...props} control={control} />
    case 'tracks':
    case 'areas':
      return <Layouts {...props} control={control} main={main} />
  }
}

export const knownValues = (control: Control) =>
  control.type === 'choice'
    ? control.options.map(({ value }) => value)
    : control.type === 'length'
      ? control.keywords
      : []

/** Controls have nowhere safe to write while a bracket is open. */
export function ControlGroup({ children }: { children: ReactNode }) {
  const complete = useExperiment(({ history }) => isComplete(history.present.css))
  return (
    <fieldset disabled={!complete} inert={!complete} className={complete ? '' : 'opacity-50'}>
      {children}
    </fieldset>
  )
}
