import type { CSSProperties } from 'react'

export type Layout = 'flex' | 'grid'

const PICTURED = [
  'justify-content',
  'align-items',
  'align-content',
  'align-self',
  'justify-items',
  'place-items',
  'flex-direction',
  'flex-wrap',
  'grid-auto-flow',
]
/** These say something about lines, so there have to be more bars than fit on one. */
const LINES = ['align-content', 'flex-wrap']
/** These change the order, so the first bar looks different. */
const ORDERED = ['flex-direction', 'flex-wrap', 'grid-auto-flow']
/** These move a bar inside its cell, so the cells take all the room there is. */
const CELLS = ['justify-items', 'place-items', 'grid-auto-flow']

/** Whether three bars can show what a value of the property does. */
export const hasPicture = (property: string) => PICTURED.includes(property)

const styleName = (property: string) =>
  property.replace(/-(.)/g, (_, letter: string) => letter.toUpperCase())

/**
 * Real boxes, laid out by the value itself, so the browser draws the picture and it cannot be wrong.
 * The same word can mean something else in a grid, such as stretch, so the layout is part of it.
 */
export function Picture({
  property,
  value,
  layout,
}: {
  property: string
  value: string
  layout: Layout
}) {
  const own = { [styleName(property)]: value } as CSSProperties
  const grid = layout === 'grid' || property === 'grid-auto-flow'
  const lines = LINES.includes(property)
  const box: CSSProperties = {
    display: grid ? 'grid' : 'flex',
    ...(grid
      ? {
          gridTemplateColumns: `repeat(${lines ? 2 : 3}, ${CELLS.includes(property) ? '1fr' : 'auto'})`,
          ...(property === 'grid-auto-flow' && { gridTemplateRows: 'repeat(2, 1fr)' }),
        }
      : lines && { flexWrap: 'wrap' }),
    ...(property !== 'align-self' && own),
  }
  return (
    <span
      aria-hidden
      style={box}
      className="h-10 w-full gap-0.75 overflow-hidden rounded-paper bg-surface-2 p-1 text-fg"
    >
      {['short', 'tall', 'middle'].map((size, index) => (
        <span
          key={size}
          style={property === 'align-self' && index === 1 ? own : undefined}
          className={`drawn rounded-[1px] bg-current ${ORDERED.includes(property) && index === 0 ? 'opacity-50' : ''} ${
            lines
              ? 'min-h-2 min-w-[45%]'
              : ORDERED.includes(property)
                ? 'min-h-2 min-w-3'
                : `min-w-3 ${['min-h-2', 'min-h-5', 'min-h-3.5'][index]}`
          }`}
        />
      ))}
    </span>
  )
}
