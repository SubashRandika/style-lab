'use client'

import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { IconButton } from '@/components/ui/icon-button'
import { Select } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import type { Control } from '@/content/experiments/schema'
import { splitValue } from '@/engines/css/source'
import { useWrite } from './controls'

type Props = {
  property: string
  control: Extract<Control, { type: 'tracks' }>
  value: string | undefined
}
const MOST = 12

/**
 * One column or row at a time: its size, its place in the list, and a way to remove it. Names of
 * lines and functions stay as they are written, so nothing in the code is lost.
 */
export function TrackEditor({ property, control, value }: Props) {
  const { write, drag, settle } = useWrite(property)
  const box = useRef<HTMLDivElement>(null)
  /** Labels of buttons, the first of which that can be used gets the focus after a change. */
  const wanted = useRef<string[]>([])
  useEffect(() => {
    for (const label of wanted.current) {
      const button = [...(box.current?.querySelectorAll('button') ?? [])].find(
        (one) => (one.getAttribute('aria-label') ?? one.textContent) === label && !one.disabled,
      )
      if (!button) continue
      button.focus()
      break
    }
    wanted.current = []
  })

  const noun = property.endsWith('rows') ? 'row' : 'column'
  const add = `Add a ${noun}`
  if (value?.startsWith('subgrid'))
    return <p className="text-fg-2">A subgrid has the {noun}s of the grid around it.</p>
  const parts = !value || value === 'none' ? [] : splitValue(value)
  const at = parts.flatMap((part, index) => (part.startsWith('[') ? [] : [index]))
  const replaced = (index: number, next: string) =>
    parts.map((part, one) => (one === index ? next : part)).join(' ')
  const move = (from: number, by: 1 | -1) => {
    const [a, b] = [at[from]!, at[from + by]!]
    const place = from + by + 1
    const ways = by < 0 ? ['up', 'down'] : ['down', 'up']
    wanted.current = ways.map((way) => `Move ${noun} ${place} ${way}`)
    write(
      parts.map((part, one) => (one === a ? parts[b]! : one === b ? parts[a]! : part)).join(' '),
    )
  }

  return (
    <div ref={box} className="flex flex-col gap-3">
      {at.length === 0 && (
        <p className="text-fg-2">
          {property.startsWith('grid-auto')
            ? `No size is set, so each ${noun} the browser adds follows its content.`
            : `The template has no ${noun}s, so the browser makes as many as it needs.`}
        </p>
      )}
      <ol className="flex flex-col gap-4">
        {at.map((index, track) => {
          const part = parts[index]!
          const place = track + 1
          const name = `${noun === 'row' ? 'Row' : 'Column'} ${place}`
          const [, digits, unit] = /^([\d.]+)(px|%|rem|fr)$/.exec(part === '0' ? '0px' : part) ?? []
          const known = control.units.find((one) => one.unit === unit)
          const mode = known?.unit ?? part
          const options = [...control.units.map((one) => one.unit), ...control.keywords, mode]
          return (
            <li key={track} className="flex flex-col gap-1 border-t border-line pt-3">
              {known && (
                <Slider
                  key={unit}
                  label={name}
                  unit={unit}
                  value={Number(digits)}
                  min={known.min}
                  // A typed value can be outside the usual range.
                  max={Math.max(known.max, Number(digits))}
                  step={known.step}
                  onChange={(next) => drag(replaced(index, `${next}${unit}`))}
                  onChangeEnd={settle}
                />
              )}
              <div className="flex items-end gap-1">
                <div className="min-w-0 flex-1">
                  <Select
                    label={known ? `${name}, unit or keyword` : name}
                    hideLabel={Boolean(known)}
                    code
                    value={mode}
                    options={[...new Set<string>(options)].map((one) => ({
                      value: one,
                      label: one,
                    }))}
                    onChange={(next) => {
                      const chosen = control.units.find((one) => one.unit === next)
                      write(replaced(index, chosen ? `${chosen.start}${chosen.unit}` : next))
                    }}
                  />
                </div>
                <IconButton
                  icon={ArrowUp}
                  label={`Move ${noun} ${place} up`}
                  isDisabled={track === 0}
                  onPress={() => move(track, -1)}
                />
                <IconButton
                  icon={ArrowDown}
                  label={`Move ${noun} ${place} down`}
                  isDisabled={place === at.length}
                  onPress={() => move(track, 1)}
                />
                <IconButton
                  icon={Trash2}
                  label={`Remove ${noun} ${place}`}
                  onPress={() => {
                    wanted.current = [place, place - 1]
                      .map((one) => `Remove ${noun} ${one}`)
                      .concat(add)
                    write(
                      at.length === 1 ? null : parts.filter((_, one) => one !== index).join(' '),
                    )
                  }}
                />
              </div>
            </li>
          )
        })}
      </ol>
      <div>
        <Button
          isDisabled={at.length >= MOST}
          onPress={() => write([...parts, control.added].join(' '))}
        >
          {add}
        </Button>
      </div>
    </div>
  )
}
