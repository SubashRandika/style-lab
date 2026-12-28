'use client'

import { freeSpace, isImplicit, isLevel, linesOf } from '@/engines/diagnostics/grid'
import type { Grid, GridAxis, GridItem, Tracks } from '@/engines/preview/messages'
import { useExperiment } from './context'
import { Section } from './section'
import { Legend } from './views/legend'
import { FREE, GAP, Swatch, Table, useNames, Value, WAYS } from './xray-parts'

// The Grid X-Ray in words and numbers: everything it draws can be read here as well.

const IMPLICIT = 'repeating-linear-gradient(120deg, currentColor 0 1px, transparent 1px 4px)'

export function GridLayers() {
  const grid = useExperiment((state) => state.measurement?.grid)
  const { name, nameOf } = useNames()
  if (!grid)
    return (
      <Section title="X-Ray">
        <p>
          The tracks of {name} cannot be measured now. They are still moving, or they are turned or
          scaled, or there are more than 100.
        </p>
      </Section>
    )
  const { columns, rows, areas, items } = grid
  const between = (axis: GridAxis, tracks: Tracks | null) =>
    tracks ? linesOf(axis, tracks).join(' to ').replaceAll('-', '−') : 'not measured'
  return (
    <Section title="X-Ray">
      <p className="text-fg-2">The tracks and items of {name}, measured in pixels.</p>
      <Axis grid={grid} axis={columns} name="Column" />
      <Axis grid={grid} axis={rows} name="Row" />
      {areas.length > 0 && (
        <Table
          caption="Named areas, from line to line"
          columns={['Area', 'Columns', 'Rows']}
          rows={areas.map((area) => ({
            key: area.name,
            name: <code className="font-mono">{area.name}</code>,
            values: [between(columns, area.columns), between(rows, area.rows)],
          }))}
        />
      )}
      {items.length > 0 && (
        <Table
          caption="Items, from line to line"
          columns={['Item', 'Columns', 'Rows']}
          rows={items.map((item) => ({
            key: item.path,
            name: nameOf(item.path),
            note: noteOn(item),
            values: [between(columns, item.columns), between(rows, item.rows)],
          }))}
        />
      )}
      {grid.loose && (
        <p className="mt-3">
          This container also holds loose text, or content from ::before or ::after. That takes a
          cell too, but there is no element to measure, so it is not in the list.
        </p>
      )}
      <Legend of="grid" />
    </Section>
  )
}

const noteOn = ({ auto: [column, row], subgrid }: GridItem) =>
  [
    column && row
      ? 'Placed by the browser'
      : column
        ? 'Column chosen by the browser'
        : row
          ? 'Row chosen by the browser'
          : '',
    subgrid && 'Shares the tracks of this grid',
  ]
    .filter(Boolean)
    .join('. ')

function Axis({ grid, axis, name }: { grid: Grid; axis: GridAxis; name: 'Column' | 'Row' }) {
  const { tracks, names, gap, way } = axis
  const free = freeSpace(grid, axis)
  const last = names.at(-1) ?? []
  const implicit = tracks.some((_, index) => isImplicit(axis, index))
  const plural = `${name}s`
  if (tracks.length === 0) return <p className="mt-4">{plural}: none yet.</p>
  return (
    <div className="mt-4">
      <Table
        caption={`${plural}, ${WAYS[way]}`}
        columns={[name, 'Lines', isLevel(axis) ? 'Width' : 'Height']}
        rows={tracks.map(({ size }, index) => ({
          key: `${index}`,
          name: index + 1,
          note: [
            names[index]?.length ? `Starts at ${names[index].join(', ')}` : '',
            isImplicit(axis, index) ? 'Implicit' : '',
          ]
            .filter(Boolean)
            .join('. '),
          values: [
            linesOf(axis, [index, index + 1])
              .join(' to ')
              .replaceAll('-', '−'),
            size,
          ],
        }))}
      />
      {last.length > 0 && <p className="text-fg-2">The last line is called {last.join(', ')}.</p>}
      {axis.subgrid && <p className="mt-2">These are tracks of the grid around it.</p>}
      {implicit && (
        <p className="mt-2">
          {axis.explicit > 0 && <Swatch color="text-flex-line" pattern={IMPLICIT} />}
          Implicit:{' '}
          {axis.explicit > 0 ? 'the template does not ask for it' : 'there is no template'}, so the
          browser added it.
        </p>
      )}
      <p className="mt-2">
        <Swatch color="text-flex-gap" pattern={GAP} />
        {gap === null ? (
          'The gap mixes units, so its size is not shown.'
        ) : (
          <>
            Gap: <Value>{`${gap}px`}</Value>.
          </>
        )}
      </p>
      {free !== null && Math.abs(free) >= 0.5 && (
        <p className="mt-2">
          <Swatch color="text-flex-free" pattern={FREE} />
          {free < 0 ? (
            <>
              The {plural.toLowerCase()} stick out by <Value>{`${-free}px`}</Value>.
            </>
          ) : (
            <>
              Still free: <Value>{`${free}px`}</Value>.
            </>
          )}
        </p>
      )}
    </div>
  )
}
