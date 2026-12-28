'use client'

import { memo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { browserAccepts, splitValue } from '@/engines/css/source'
import { useBench } from './context'
import { useWrite } from './controls'
import { useNextFocus } from './next-focus'

const EMPTY = '.'
const MOST = { columns: 6, rows: 8 }

/** The rows of a map such as "header header" "menu content". Rows can differ in length. */
export const readMap = (value: string | undefined) =>
  splitValue(value ?? '')
    .filter((part) => /^["']/.test(part))
    .map((part) =>
      part
        .slice(1, -1)
        .split(/\s+/)
        .filter(Boolean)
        .map((name) => (/^\.+$/.test(name) ? EMPTY : name)),
    )
const writeMap = (map: string[][]) =>
  map.length > 0 && map[0]!.length > 0 ? map.map((row) => `"${row.join(' ')}"`).join(' ') : null

/** The first area whose cells do not form a rectangle. The browser then ignores the whole map. */
export function brokenArea(map: string[][]) {
  const names = new Set(map.flat().filter((name) => name !== EMPTY))
  return [...names].find((name) => {
    const cells = map.flatMap((row, y) =>
      row.flatMap((one, x) => (one === name ? [[x, y] as const] : [])),
    )
    const size = (at: 0 | 1) => {
      const all = cells.map((cell) => cell[at])
      return Math.max(...all) - Math.min(...all) + 1
    }
    return cells.length !== size(0) * size(1)
  })
}

/** Choose a name, then press the cells it should cover. Every step is a button. */
export const AreasEditor = memo(function AreasEditor({
  property,
  value,
  onWrite,
}: {
  property: string
  value: string | undefined
  onWrite: () => void
}) {
  const { scene } = useBench()
  const { write } = useWrite(property, onWrite)
  const { box, focusNext } = useNextFocus()
  const map = readMap(value)
  const width = Math.max(0, ...map.map((row) => row.length))
  const full = map.map((row) => Array.from({ length: width }, (_, x) => row[x] ?? EMPTY))
  // The names that elements in the page ask for, and any others that the map already has.
  const asked = [...scene.base.matchAll(/grid-area:\s*([a-z][\w-]*)/g)].map(([, name]) => name!)
  const names = [
    ...new Set([...asked.filter((name) => name !== 'auto'), ...full.flat(), EMPTY]),
  ].sort((a, b) => Number(a === EMPTY) - Number(b === EMPTY))
  const [chosen, setChosen] = useState(names[0]!)
  const brush = names.includes(chosen) ? chosen : names[0]!
  const broken = brokenArea(full)
  const missing = asked.filter((name) => name !== 'auto' && !full.flat().includes(name))
  const label = (name: string) => (name === EMPTY ? 'empty' : name)
  const resizes = [
    {
      name: 'Add a row',
      other: 'Remove the last row',
      off: map.length >= MOST.rows,
      change: () => [...full, Array<string>(Math.max(1, width)).fill(brush)],
    },
    {
      name: 'Remove the last row',
      other: 'Add a row',
      off: map.length === 0,
      change: () => full.slice(0, -1),
    },
    {
      name: 'Add a column',
      other: 'Remove the last column',
      off: map.length === 0 || width >= MOST.columns,
      change: () => full.map((row) => [...row, row.at(-1)!]),
    },
    {
      name: 'Remove the last column',
      // Without its last column the map is gone, and only a row can be added.
      other: 'Add a row',
      off: width === 0,
      change: () => full.map((row) => row.slice(0, -1)),
    },
  ]

  return (
    <div ref={box} className="flex flex-col gap-3">
      <fieldset>
        <legend className="mb-1">Name to place</legend>
        <div className="flex flex-wrap gap-1">
          {names.map((name) => (
            <label
              key={name}
              className="relative inline-flex min-h-8 cursor-pointer items-center rounded-control border border-control px-3 font-mono has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent pointer-coarse:min-h-11"
            >
              <input
                type="radio"
                name={`${property}-name`}
                checked={name === brush}
                onChange={() => setChosen(name)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              {label(name)}
            </label>
          ))}
        </div>
      </fieldset>
      <div role="group" aria-label="Map" className="flex flex-col gap-1">
        {full.map((row, y) => (
          <div key={y} className="flex gap-1">
            {row.map((name, x) => (
              <button
                key={x}
                type="button"
                aria-label={`Row ${y + 1}, column ${x + 1}: ${label(name)}`}
                onClick={() =>
                  write(
                    writeMap(
                      full.map((line, i) =>
                        line.map((old, j) => (i === y && j === x ? brush : old)),
                      ),
                    ),
                  )
                }
                className={`min-h-11 min-w-0 flex-1 cursor-pointer truncate rounded-control border px-1 font-mono hover:border-accent focus-visible:outline-2 focus-visible:outline-accent ${name === EMPTY ? 'border-dashed border-control text-fg-2' : 'border-control bg-surface-2'}`}
              >
                {label(name)}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div role="status">
        {broken && (
          <p>
            The cells of <code className="font-mono">{broken}</code> do not form a rectangle, so the
            browser ignores the whole map. Add or remove cells until they do.
          </p>
        )}
        {!broken && missing.length > 0 && (
          <p>
            Not in the map: <code className="font-mono">{missing.join(', ')}</code>. The browser
            looks for another place for it.
          </p>
        )}
        {!broken && value && value !== 'none' && !browserAccepts(property, value) && (
          <p>Every row needs the same number of names.</p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {resizes.map(({ name, other, off, change }) => (
          <Button
            key={name}
            isDisabled={off}
            onPress={() => {
              focusNext(name, other)
              write(writeMap(change()))
            }}
          >
            {name}
          </Button>
        ))}
      </div>
    </div>
  )
})
