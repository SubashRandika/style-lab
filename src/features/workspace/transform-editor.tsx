'use client'

import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import { IconButton } from '@/components/ui/icon-button'
import { Select } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { splitValue } from '@/engines/css/source'
import { readTransform, writeTransform } from '@/engines/css/transform'
import { useNextFocus } from './next-focus'

export type Editing = {
  property: string
  value: string | undefined
  /** Null takes the declaration out. */
  onChange: (value: string | null) => void
  /** Many changes that are one step to undo. */
  onDrag: (value: string) => void
  onDragEnd: () => void
}

type Range = { min: number; max: number; step: number }
const RANGES: Record<string, Range> = {
  px: { min: -200, max: 200, step: 1 },
  '%': { min: -100, max: 100, step: 1 },
  rem: { min: -12, max: 12, step: 0.25 },
  deg: { min: -180, max: 180, step: 1 },
  turn: { min: -1, max: 1, step: 0.05 },
  '': { min: 0, max: 2, step: 0.05 },
}
const AMOUNT = /^([+-]?\d*\.?\d+)([a-z%]*)$/i

type Part = { label: string; unit: string }
/** What each function takes, with what a browser uses when it is left out. */
const FUNCTIONS: Record<string, { parts: Part[]; start: string[] }> = {
  translate: {
    parts: [
      { label: 'across', unit: 'px' },
      { label: 'down', unit: 'px' },
    ],
    start: ['20px', '0px'],
  },
  translateX: { parts: [{ label: 'across', unit: 'px' }], start: ['20px'] },
  translateY: { parts: [{ label: 'down', unit: 'px' }], start: ['20px'] },
  translateZ: { parts: [{ label: 'towards you', unit: 'px' }], start: ['40px'] },
  rotate: { parts: [{ label: 'angle', unit: 'deg' }], start: ['15deg'] },
  rotateX: { parts: [{ label: 'angle', unit: 'deg' }], start: ['30deg'] },
  rotateY: { parts: [{ label: 'angle', unit: 'deg' }], start: ['30deg'] },
  rotateZ: { parts: [{ label: 'angle', unit: 'deg' }], start: ['15deg'] },
  scale: {
    parts: [
      { label: 'width', unit: '' },
      { label: 'height', unit: '' },
    ],
    start: ['1.2'],
  },
  scaleX: { parts: [{ label: 'width', unit: '' }], start: ['1.2'] },
  scaleY: { parts: [{ label: 'height', unit: '' }], start: ['1.2'] },
  skew: {
    parts: [
      { label: 'across', unit: 'deg' },
      { label: 'down', unit: 'deg' },
    ],
    start: ['10deg', '0deg'],
  },
  skewX: { parts: [{ label: 'across', unit: 'deg' }], start: ['10deg'] },
  skewY: { parts: [{ label: 'down', unit: 'deg' }], start: ['10deg'] },
  perspective: { parts: [{ label: 'distance', unit: 'px' }], start: ['800px'] },
}
const OFFERED = [
  'translate',
  'rotate',
  'scale',
  'skew',
  'translateZ',
  'rotateX',
  'rotateY',
  'perspective',
]

/** One length, angle or number. Anything else, such as calc(), is only named. */
function Amount({
  label,
  text,
  unit: usual,
  least,
  onDrag,
  onDragEnd,
}: {
  label: string
  text: string
  /** For a 0 without one. */
  unit: string
  least?: number
  onDrag: (text: string) => void
  onDragEnd: () => void
}) {
  const [, digits, written] = AMOUNT.exec(text.trim()) ?? []
  const unit = written || usual
  const range = RANGES[unit]
  if (digits === undefined || !range)
    return (
      <p>
        {label}: <code className="font-mono">{text}</code>
      </p>
    )
  const value = Number(digits)
  return (
    <Slider
      label={label}
      unit={unit}
      value={value}
      min={Math.min(least ?? range.min, value)}
      max={Math.max(usual === 'px' && least !== undefined ? 2000 : range.max, value)}
      step={range.step}
      onChange={(next) => onDrag(`${next}${unit}`)}
      onChangeEnd={onDragEnd}
    />
  )
}

/** Controls for translate, rotate, scale and transform. The browser alone says where the box goes. */
export function TransformEditor(props: Editing) {
  const { property, value } = props
  const parts = !value || value === 'none' ? [] : splitValue(value)
  const editor =
    property === 'transform' ? (
      <Functions {...props} />
    ) : property === 'rotate' ? (
      <Rotate {...props} parts={parts} />
    ) : (
      <Two {...props} parts={parts} />
    )
  return (
    <div role="group" aria-label={property} className="flex flex-col gap-2">
      <p>
        <span className="font-mono">{property}</span>
        <code className="block font-mono text-fg-2">{value ?? 'not set'}</code>
      </p>
      {editor}
    </div>
  )
}

/** translate and scale: across and down. */
function Two({ property, parts, onChange, onDrag, onDragEnd }: Editing & { parts: string[] }) {
  const scale = property === 'scale'
  const none = scale ? '1' : '0px'
  const [first = none, second = scale ? first : none, ...rest] = parts
  // A size below 0 mirrors the box. It can be typed, but nobody drags there by accident.
  const write = (a: string, b: string) => {
    // One number stands for both directions.
    onDrag(scale && a === b && rest.length === 0 ? a : [a, b, ...rest].join(' '))
  }
  const unit = scale ? '' : 'px'
  const linked = scale && first === second
  return (
    <>
      <Amount
        label={linked ? 'Size' : scale ? 'Width' : 'Across'}
        text={first}
        unit={unit}
        onDrag={(next) => write(next, linked ? next : second)}
        onDragEnd={onDragEnd}
      />
      {!linked && (
        <Amount
          label={scale ? 'Height' : 'Down'}
          text={second}
          unit={unit}
          onDrag={(next) => write(first, next)}
          onDragEnd={onDragEnd}
        />
      )}
      {scale && (
        <Switch
          isSelected={linked}
          onChange={(on) =>
            onChange(on ? first : `${first} ${Math.round((Number(first) + 0.1) * 100) / 100 || 1}`)
          }
        >
          Same in both directions
        </Switch>
      )}
    </>
  )
}

const AXES = [
  { value: 'z', label: 'Flat, like a wheel' },
  { value: 'x', label: 'Around a level line' },
  { value: 'y', label: 'Around an upright line' },
]

function Rotate({ parts, onChange, onDrag, onDragEnd }: Editing & { parts: string[] }) {
  const angle = parts.find((one) => /[a-z]$/i.test(one) && /\d/.test(one)) ?? '0deg'
  const [axis = 'z', ...more] = parts.filter((one) => one !== angle)
  // A line in any direction is three numbers.
  const known = more.length === 0 && AXES.some(({ value }) => value === axis)
  const write = (axis: string, angle: string) =>
    [...(axis === 'z' ? [] : [axis]), ...more, angle].join(' ')
  return (
    <>
      <Amount
        label="Angle"
        text={angle}
        unit="deg"
        onDrag={(next) => onDrag(write(axis, next))}
        onDragEnd={onDragEnd}
      />
      {known && (
        <Select
          label="Direction"
          value={axis}
          options={AXES}
          onChange={(next) => onChange(write(next, angle))}
        />
      )}
    </>
  )
}

/** The functions run one after the other, so their order can be changed as well. */
function Functions({ value, onChange, onDrag, onDragEnd }: Editing) {
  const { box, focusNext } = useNextFocus()
  const all = readTransform(value ?? 'none')
  if (!all)
    return <p className="text-fg-2">This is not a list of functions. Change it in the code.</p>
  const put = (index: number, at: number, text: string) =>
    writeTransform(
      all.map((one, place) =>
        place === index
          ? { ...one, values: Object.assign([...one.values], { [at]: text }) as string[] }
          : one,
      ),
    )
  const swap = (index: number, by: 1 | -1) => {
    const next = [...all]
    ;[next[index], next[index + by]] = [next[index + by]!, next[index]!]
    const place = index + by + 1
    const ways = by < 0 ? ['up', 'down'] : ['down', 'up']
    focusNext(...ways.map((way) => `Move function ${place} ${way}`))
    onChange(writeTransform(next))
  }
  return (
    <div ref={box} className="flex flex-col gap-3">
      {all.length > 0 && (
        <ol className="flex flex-col gap-3">
          {all.map(({ name, values }, index) => (
            <li key={index} className="flex flex-col gap-1 border-t border-line pt-2">
              <div className="flex items-center gap-1">
                <span className="mr-auto font-mono">
                  {index + 1}. {name}
                </span>
                <IconButton
                  icon={ArrowUp}
                  label={`Move function ${index + 1} up`}
                  isDisabled={index === 0}
                  onPress={() => swap(index, -1)}
                />
                <IconButton
                  icon={ArrowDown}
                  label={`Move function ${index + 1} down`}
                  isDisabled={index === all.length - 1}
                  onPress={() => swap(index, 1)}
                />
                <IconButton
                  icon={Trash2}
                  label={`Remove function ${index + 1}`}
                  onPress={() => {
                    focusNext(`Remove function ${index + 1}`, `Remove function ${index}`)
                    onChange(
                      all.length === 1
                        ? null
                        : writeTransform(all.filter((_, place) => place !== index)),
                    )
                  }}
                />
              </div>
              {FUNCTIONS[name]?.parts.map(({ label, unit }, at) => (
                <Amount
                  key={label}
                  label={`${name}, ${label}`}
                  // scale(2) is scale(2, 2), but translate(2px) is translate(2px, 0).
                  text={values[at] ?? (name === 'scale' ? values[0]! : `0${unit}`)}
                  unit={unit}
                  least={name === 'perspective' ? 100 : undefined}
                  onDrag={(next) => onDrag(put(index, at, next))}
                  onDragEnd={onDragEnd}
                />
              )) ?? <code className="font-mono text-fg-2">{values.join(', ')}</code>}
            </li>
          ))}
        </ol>
      )}
      <Select
        label="Add a function"
        code
        value=""
        options={[
          { value: '', label: 'Choose one' },
          ...OFFERED.map((name) => ({ value: name, label: name })),
        ]}
        onChange={(name) =>
          name && onChange(writeTransform([...all, { name, values: [...FUNCTIONS[name]!.start] }]))
        }
      />
    </div>
  )
}
