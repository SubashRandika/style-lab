import {
  cellOf,
  emptyCells,
  freeSpace,
  isImplicit,
  linesOf,
  spaceAround,
} from '@/engines/diagnostics/grid'
import type { Grid, GridAxis, Measurement, Tracks } from '@/engines/preview/messages'
import { count, listed, px, range, raw, same, type Part } from './parts'

const sizesOf = ({ tracks }: GridAxis) => tracks.map(({ size }) => size).filter((size) => size > 0)

/** "3 columns, each 64px" */
function tracksOf(axis: GridAxis, noun: string): Part[] {
  const sizes = sizesOf(axis)
  const many = raw(count(sizes.length, noun))
  if (sizes.length === 0) return [many]
  if (sizes.length > 1 && same(sizes)) return [many, ', each ', px(sizes[0]!)]
  if (sizes.length <= 4) return [many, ': ', ...listed(sizes.map(px))]
  return [many, ', ', ...range(sizes)]
}

const between = (axis: GridAxis, tracks: Tracks) => {
  const [from, to] = linesOf(axis, tracks)
  return raw(`${from} to ${to}`.replaceAll('-', '−'))
}

function sizing(grid: Grid, property: string): Part[] {
  const isRow = property.endsWith('rows')
  const [axis, other] = isRow ? [grid.rows, grid.columns] : [grid.columns, grid.rows]
  const [one, another] = isRow ? ['row', 'column'] : ['column', 'row']
  const { tracks, explicit, subgrid } = axis
  if (subgrid) return ['It has ', ...tracksOf(axis, one), '. They belong to the grid around it.']
  const added = tracks.length - explicit
  const free = freeSpace(grid, axis)
  const gone = tracks.length - sizesOf(axis).length
  return [
    'The grid has ',
    ...tracksOf(axis, one),
    '. ',
    ...(added > 0
      ? [
          explicit === 0
            ? 'Without a template, the browser makes what the items need. '
            : `The template asks for ${explicit}. The browser added the rest, because an item needed them. `,
        ]
      : []),
    ...(gone > 0
      ? [raw(count(gone, `empty ${one}`)), gone === 1 ? ' takes no space. ' : ' take no space. ']
      : []),
    ...(free !== null && free <= -0.5
      ? ['That is ', px(-free), ' more than the grid has room for. ']
      : free !== null && free >= 0.5
        ? [px(free), ' stays empty. ']
        : []),
    `The ${count(grid.items.length, 'item')} are in `,
    raw(count(sizesOf(other).length, another)),
    '.',
  ]
}

function added(grid: Grid, property: string): Part[] {
  const [axis, noun] = property.endsWith('rows')
    ? [grid.rows, 'row']
    : ([grid.columns, 'column'] as const)
  const sizes = axis.tracks.filter((_, index) => isImplicit(axis, index)).map(({ size }) => size)
  if (sizes.length === 0)
    return [`The template has all the ${noun}s that the items need, so the browser added none.`]
  return [
    'The browser added ',
    raw(count(sizes.length, noun)),
    sizes.length > 1 && same(sizes) ? ', each ' : ': ',
    ...(same(sizes) ? [px(sizes[0]!)] : listed(sizes.map(px))),
    axis.explicit > 0 ? `. The template has ${count(axis.explicit, noun)} of its own.` : '.',
  ]
}

function placed(grid: Grid, path: string): Part[] {
  const item = grid.items.find((one) => one.path === path)
  if (!item?.columns || !item.rows) return []
  const covers = ([from, to]: Tracks, axis: GridAxis, noun: string): Part[] => [
    raw(count(to - from, noun)),
    ', from line ',
    between(axis, [from, to]),
  ]
  const outside = [
    ['column', grid.columns, item.columns],
    ['row', grid.rows, item.rows],
  ] as const
  const extra = outside.filter(
    ([, axis, [from, to]]) =>
      axis.explicit > 0 && (isImplicit(axis, from) || isImplicit(axis, to - 1)),
  )
  return [
    'It covers ',
    ...covers(item.columns, grid.columns, 'column'),
    ', and ',
    ...covers(item.rows, grid.rows, 'row'),
    '. On screen it is ',
    px(item.rect.width),
    ' wide and ',
    px(item.rect.height),
    ' tall.',
    ...extra.map(([noun]) => ` That is outside the template, so the browser added a ${noun}.`),
  ]
}

function areas(grid: Grid): Part[] {
  const outside = grid.items.filter(
    ({ columns, rows }) =>
      (columns && isImplicit(grid.columns, columns[1] - 1)) ||
      (rows && isImplicit(grid.rows, rows[1] - 1)),
  ).length
  return [
    'The map has ',
    raw(count(grid.areas.length, 'area')),
    ': ',
    ...listed(grid.areas.map(({ name }) => name)),
    '. The grid has ',
    raw(count(grid.columns.tracks.length, 'column')),
    ' and ',
    raw(count(grid.rows.tracks.length, 'row')),
    '.',
    ...(outside > 0
      ? [' ', raw(count(outside, 'item')), ' found no place in the map, so the browser added one.']
      : []),
  ]
}

/** Where an item is in its cell, or the first item for a property that is about all of them. */
function inCell(grid: Grid, path: string | undefined, note: string): Part[] {
  const item = path ? grid.items.find((one) => one.path === path) : grid.items[0]
  const cell = item && cellOf(grid, item)
  if (!cell) return []
  const [left, right, top, bottom] = spaceAround(cell, item.rect)
  return [
    note && `${note} `,
    path ? 'Its cell is ' : 'The first cell is ',
    px(cell.width),
    ' by ',
    px(cell.height),
    ', and the item is ',
    px(item.rect.width),
    ' by ',
    px(item.rect.height),
    '. You see ',
    px(left),
    ' on its left, ',
    px(right),
    ' on its right, ',
    px(top),
    ' above and ',
    px(bottom),
    ' below.',
  ]
}

function whole(grid: Grid, property: string, note: string): Part[] {
  const isRow = property.startsWith('align')
  const axis = isRow ? grid.rows : grid.columns
  const free = freeSpace(grid, axis)
  const noun = isRow ? 'row' : 'column'
  const tracks = axis.tracks.filter(({ size }) => size > 0).sort((a, b) => a.start - b.start)
  const [first, last] = [tracks[0], tracks.at(-1)]
  if (free === null || !first || !last) return []
  if (free <= 0.05)
    return [
      `The ${noun}s and gaps `,
      ...(free < -0.05
        ? ['need ', px(-free), ' more than there is']
        : ['use all the space there is']),
      ', so there is none to share.',
    ]
  const { content } = grid
  const [start, end] = isRow
    ? [content.y, content.y + content.height]
    : [content.x, content.x + content.width]
  const apart = tracks.slice(1).map((one, i) => one.start - tracks[i]!.start - tracks[i]!.size)
  return [
    `The ${noun}s and gaps leave `,
    px(free),
    `. ${note} You see `,
    px(first.start - start),
    isRow ? ' above the first row, ' : ' on the left, ',
    ...(apart.length > 0 ? [...range(apart), ` between the ${noun}s`] : []),
    ' and ',
    px(end - last.start - last.size),
    isRow ? ' below the last one.' : ' on the right.',
  ]
}

const flow = (grid: Grid, note: string): Part[] => {
  const empty = emptyCells(grid)
  return [
    `${note} The ${count(grid.items.length, 'item')} are in `,
    raw(count(sizesOf(grid.columns).length, 'column')),
    ' and ',
    raw(count(sizesOf(grid.rows).length, 'row')),
    '. ',
    ...(empty === 0
      ? ['No cell is empty.']
      : [raw(count(empty, 'cell')), empty === 1 ? ' is empty.' : ' are empty.']),
  ]
}

/** Undefined for a property that says nothing about a grid, or when the target has none. */
export function explainGrid(
  property: string,
  note: string,
  { target, targetGrid: grid }: Measurement,
): Part[] | undefined {
  const { path } = target!
  const own = target!.computed.display?.includes('grid') ?? false
  if (/^grid-(column|row|area)/.test(property)) return grid ? placed(grid, path) : []
  if (/^(justify|align|place)-self$/.test(property))
    return grid?.items.some((one) => one.path === path) ? inCell(grid, path, note) : undefined
  const about = /^(grid|(justify|align|place)-(items|content)$)/.test(property)
  if (!about || (!own && !property.startsWith('grid') && !/justify-items/.test(property))) return
  if (!grid || !own) return []
  switch (property) {
    case 'grid-auto-rows':
    case 'grid-auto-columns':
      return added(grid, property)
    case 'grid-auto-flow':
      return flow(grid, note)
    case 'grid-template-areas':
      return areas(grid)
    case 'grid-template':
    case 'grid':
      return [
        'The grid has ',
        ...tracksOf(grid.columns, 'column'),
        '. It has ',
        ...tracksOf(grid.rows, 'row'),
        '.',
      ]
    case 'justify-items':
    case 'align-items':
    case 'place-items':
      return inCell(grid, undefined, note)
    case 'justify-content':
    case 'align-content':
      return whole(grid, property, note)
  }
  return sizing(grid, property)
}
