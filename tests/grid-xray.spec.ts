import { expect, test, type Page } from '@playwright/test'
import { freeSpace, isImplicit, linesOf } from '../src/engines/diagnostics/grid'
import type { Grid, GridAxis, Way } from '../src/engines/preview/messages'
import { bench, show, start } from './bench'

// The Grid X-Ray, checked against positions worked out by hand from the rules of CSS, never
// against the way the preview measures them.

// Lets a test look at what was drawn. The page cannot reach it, because the root is closed.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const attach = Element.prototype.attachShadow
    Element.prototype.attachShadow = function () {
      return attach.call(this, { mode: 'open' })
    }
  })
  await start(page)
})

/** The inside of the container starts at 30, 30 and is 500px wide. */
const look = async (page: Page, container: string, items: string[], extra = '') => {
  const { grid } = await show(page, {
    html: `<div id="target">${items.map((_, index) => `<i class="i${index}"></i>`).join('')}</div>`,
    css: `body { margin: 0; padding: 20px }
      #target { display: grid; width: 500px; padding: 10px; ${container} }
      i { min-height: 40px }
      ${items.map((css, index) => `.i${index} { ${css} }`).join(' ')} ${extra}`,
    xray: 'items',
  })
  return grid!
}
const starts = ({ tracks }: GridAxis) => tracks.map(({ start }) => start)
const sizes = ({ tracks }: GridAxis) => tracks.map(({ size }) => size)
const closeTo = (numbers: number[]) => numbers.map((number) => expect.closeTo(number, 1))
const implicit = (axis: GridAxis) => axis.tracks.map((_, index) => isImplicit(axis, index))
/** Between which lines each item is: columns, then rows. */
const places = ({ columns, rows, items }: Grid) =>
  items.map((item) => [
    item.columns && linesOf(columns, item.columns).join('/'),
    item.rows && linesOf(rows, item.rows).join('/'),
  ])
const nothing = (count: number) => Array<string>(count).fill('')

type Expected = { starts: number[]; sizes: number[]; implicit?: number[]; free: number }
const layouts: [string, string, string[], Expected, Expected][] = [
  [
    'fixed and flexible columns with a gap',
    'grid-template-columns: 100px 1fr 3fr; gap: 10px',
    nothing(4),
    { starts: [30, 140, 245], sizes: [100, 95, 285], free: 0 },
    { starts: [30, 80], sizes: [40, 40], implicit: [0, 1], free: 0 },
  ],
  [
    'columns in the middle, and rows apart',
    `grid-template: 40px 40px / 100px 100px; justify-content: center; height: 200px;
      align-content: space-between`,
    nothing(4),
    { starts: [180, 280], sizes: [100, 100], free: 300 },
    { starts: [30, 190], sizes: [40, 40], free: 120 },
  ],
  [
    'columns that do not fit',
    'grid-template-columns: 300px 300px; gap: 20px',
    nothing(2),
    { starts: [30, 350], sizes: [300, 300], free: -120 },
    { starts: [30], sizes: [40], implicit: [0], free: 0 },
  ],
  [
    'tracks after the template',
    'grid-template: 50px / 100px 100px; grid-auto-columns: 60px; grid-auto-rows: 30px; gap: 10px',
    ['grid-column: 4', 'grid-row: 3'],
    { starts: [30, 140, 250, 320], sizes: [100, 100, 60, 60], implicit: [2, 3], free: 150 },
    { starts: [30, 90, 130], sizes: [50, 30, 30], implicit: [1, 2], free: 0 },
  ],
  [
    'tracks before the template',
    'grid-template: 50px / 100px 100px; grid-auto-columns: 60px; gap: 10px',
    ['grid-column: -5', ''],
    { starts: [30, 100, 170, 280], sizes: [60, 60, 100, 100], implicit: [0, 1], free: 150 },
    { starts: [30], sizes: [50], free: 0 },
  ],
  [
    'columns that auto-fill keeps empty',
    'grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 20px',
    nothing(2),
    { starts: [30, 160, 290, 420], sizes: [110, 110, 110, 110], free: 0 },
    { starts: [30], sizes: [40], implicit: [0], free: 0 },
  ],
  [
    'columns that auto-fit removes when empty',
    'grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 20px',
    nothing(2),
    { starts: [30, 290, 530, 530], sizes: [240, 240, 0, 0], free: 0 },
    { starts: [30], sizes: [40], implicit: [0], free: 0 },
  ],
  [
    'no template at all',
    'gap: 10px',
    nothing(2),
    { starts: [30], sizes: [500], implicit: [0], free: 0 },
    { starts: [30, 80], sizes: [40, 40], implicit: [0, 1], free: 0 },
  ],
  [
    'an empty grid',
    'grid-template: 50px 1fr / 1fr 1fr; height: 150px',
    [],
    { starts: [30, 280], sizes: [250, 250], free: 0 },
    { starts: [30, 80], sizes: [50, 100], free: 0 },
  ],
  [
    'text that runs from right to left',
    'grid-template-columns: 100px 200px; gap: 10px; direction: rtl',
    nothing(2),
    { starts: [430, 220], sizes: [100, 200], free: 190 },
    { starts: [30], sizes: [40], implicit: [0], free: 0 },
  ],
  [
    'a gap in percent',
    'grid-template-columns: 100px 100px; gap: 10%; height: 100px; align-content: start',
    nothing(4),
    { starts: [30, 180], sizes: [100, 100], free: 250 },
    { starts: [30, 80], sizes: [40, 40], implicit: [0, 1], free: 10 },
  ],
]
for (const [name, container, items, columns, rows] of layouts)
  test(`it finds the tracks of ${name}`, async ({ page }) => {
    const grid = await look(page, container, items)
    for (const [axis, expected] of [
      [grid.columns, columns],
      [grid.rows, rows],
    ] as const) {
      expect(starts(axis)).toEqual(closeTo(expected.starts))
      expect(sizes(axis)).toEqual(closeTo(expected.sizes))
      expect(implicit(axis)).toEqual(
        expected.starts.map((_, index) => !!expected.implicit?.includes(index)),
      )
      expect(freeSpace(grid, axis)).toBeCloseTo(expected.free, 0)
    }
  })

const directions: [string, Way, Way][] = [
  ['', 'right', 'down'],
  ['direction: rtl', 'left', 'down'],
  ['writing-mode: vertical-rl', 'down', 'left'],
  ['writing-mode: vertical-lr', 'down', 'right'],
]
for (const [css, columns, rows] of directions)
  test(`the numbers follow the text: ${css || 'left to right'}`, async ({ page }) => {
    const grid = await look(
      page,
      `grid-template: 40px 50px / 60px 70px; height: 200px; gap: 10px; ${css}`,
      nothing(4),
      'i { min-height: 0 }',
    )
    expect([grid.columns.way, grid.rows.way]).toEqual([columns, rows])
    expect([sizes(grid.columns), sizes(grid.rows)]).toEqual([
      [60, 70],
      [40, 50],
    ])
    expect(places(grid)).toEqual([
      ['1/2', '1/2'],
      ['2/3', '1/2'],
      ['1/2', '2/3'],
      ['2/3', '2/3'],
    ])
    // The items fill their cells, so they are where the tracks are.
    for (const { rect, columns, rows } of grid.items) {
      const [x, y] = grid.columns.way === 'down' ? [rows, columns] : [columns, rows]
      const [h, v] =
        grid.columns.way === 'down' ? [grid.rows, grid.columns] : [grid.columns, grid.rows]
      expect(rect.x).toBeCloseTo(h.tracks[x![0]]!.start, 1)
      expect(rect.y).toBeCloseTo(v.tracks[y![0]]!.start, 1)
    }
  })

const placed: [string, string, string[], (string | null)[][], boolean[][]?][] = [
  [
    'items placed by line, counted from both ends',
    'grid-template: repeat(2, 40px) / repeat(4, 1fr)',
    ['grid-column: 1 / -1', 'grid-column: 2 / 4; grid-row: 2', 'grid-area: 1 / -2 / 3 / -1'],
    // The other two have a row of their own, so they go first and leave row 3 for this one.
    [
      ['1/5', '3/4'],
      ['2/4', '2/3'],
      ['4/5', '1/3'],
    ],
    [
      [false, true],
      [false, false],
      [false, false],
    ],
  ],
  [
    'items that are smaller than their cells',
    'grid-template: 100px / 1fr 1fr 1fr; gap: 5px; place-items: center',
    [
      'width: 20px',
      'width: 30px; justify-self: end; align-self: start; margin: 4px',
      'width: 10px; margin: auto 0 0 auto',
    ],
    [
      ['1/2', '1/2'],
      ['2/3', '1/2'],
      ['3/4', '1/2'],
    ],
  ],
  [
    'items that are moved or larger than their cells',
    'grid-template: 100px / 1fr 1fr',
    ['position: relative; left: 90px; width: 400px', 'transform: translateX(-50px)'],
    [
      ['1/2', '1/2'],
      ['2/3', '1/2'],
    ],
  ],
  [
    'items that the browser places around others',
    'grid-template-columns: repeat(3, 1fr); grid-auto-flow: dense',
    ['grid-column: span 2', 'grid-column: span 2', ''],
    [
      ['1/3', '1/2'],
      ['1/3', '2/3'],
      ['3/4', '1/2'],
    ],
    [
      [true, true],
      [true, true],
      [true, true],
    ],
  ],
  [
    'items before line 1',
    'grid-template: 40px / 100px 100px; grid-auto-columns: 50px',
    ['grid-column: -4 / 2', 'grid-column: 1; grid-row: 1'],
    [
      ['-4/2', '2/3'],
      ['1/2', '1/2'],
    ],
  ],
]
for (const [name, container, items, expected, auto] of placed)
  test(`it finds ${name}`, async ({ page }) => {
    const grid = await look(page, container, items)
    expect(places(grid)).toEqual(expected)
    if (auto) expect(grid.items.map((item) => item.auto)).toEqual(auto)
  })

test('it knows the names of lines and areas', async ({ page }) => {
  const grid = await look(
    page,
    `grid-template-columns: [full-start side] 100px [side-end] 1fr [full-end];
      grid-template-areas: 'head head' 'nav .' 'nav main'`,
    ['grid-area: main', 'grid-area: head', 'grid-column: side'],
  )
  expect(grid.columns.names).toEqual([['full-start', 'side'], ['side-end'], ['full-end']])
  expect(grid.areas).toEqual([
    { name: 'head', columns: [0, 2], rows: [0, 1] },
    { name: 'nav', columns: [0, 1], rows: [1, 3] },
    { name: 'main', columns: [1, 2], rows: [2, 3] },
  ])
  expect(places(grid).slice(0, 2)).toEqual([
    ['2/3', '3/4'],
    ['1/3', '1/2'],
  ])
})

test('a subgrid has the tracks of its parent, inside its own padding', async ({ page }) => {
  const css = `body { margin: 0; padding: 20px }
    div { display: grid; width: 500px; grid-template-columns: 100px 1fr 1fr; gap: 10px }
    #target { display: grid; grid-column: 2 / 4; padding: 0 15px;
      grid-template-columns: subgrid [a] [b] [c]; grid-template-rows: subgrid; grid-row: span 2 }
    b { height: 30px }`
  const { grid } = await show(page, {
    html: '<div><i></i><section id="target"><b></b><b></b><b></b></section></div>',
    css,
    xray: 'items',
  })
  const { columns, rows } = grid!
  expect([columns.subgrid, rows.subgrid, columns.gap]).toEqual([true, true, 10])
  // Both columns are 190px wide in the parent, and the padding takes 15px on each side.
  expect(starts(columns)).toEqual(closeTo([145, 330]))
  expect(sizes(columns)).toEqual(closeTo([175, 175]))
  expect(columns.names).toEqual([['a'], ['b'], ['c']])
  expect(sizes(rows)).toEqual(closeTo([30, 30]))
  expect(places(grid!)).toEqual([
    ['1/2', '1/2'],
    ['2/3', '1/2'],
    ['1/2', '2/3'],
  ])

  // Without a grid around it, it has the tracks that its items need.
  const alone = await look(page, 'grid-template: subgrid / subgrid', nothing(3))
  expect(sizes(alone.columns)).toEqual([500])
  expect(sizes(alone.rows)).toEqual([40, 40, 40])
  expect(alone.rows.explicit).toBe(0)
  expect(places(alone).map(([, row]) => row)).toEqual(['1/2', '2/3', '3/4'])
})

test('it says when text takes a cell, and what cannot be measured', async ({ page }) => {
  const css = '#target { display: grid; grid-template-columns: 1fr 1fr; width: 400px }'
  const of = async (html: string, more = '') =>
    (await show(page, { html: `<div id="target">${html}</div>`, css: css + more, xray: 'items' }))
      .grid
  expect((await of('<i></i>'))!.loose).toBe(false)
  const loose = (await of('Text <i></i>'))!
  expect(loose.loose).toBe(true)
  expect(places(loose)).toEqual([['2/3', '1/2']])
  expect((await of('<i></i>', "#target::before { content: 'x' }"))!.loose).toBe(true)
  expect(await of('<i></i>', '#target { rotate: 4deg }')).toBeNull()
  expect(await of('<i></i>', '#target { grid-template-rows: repeat(101, 1px) }')).toBeNull()
})

test('it shows the grid of a selected item, and measures it for the target', async ({ page }) => {
  const html = '<div><p id="target">a</p><p>b</p></div>'
  const css = 'div { display: grid; grid-template-columns: 1fr 1fr }'
  const item = await show(page, { html, css, xray: 'items', around: true })
  expect([item.container, item.layout, item.itemOf]).toEqual(['0', 'grid', null])
  expect(item.targetGrid).toEqual(item.grid)
  const hidden = await show(page, { html, css, around: true })
  expect([hidden.layout, hidden.grid]).toEqual(['grid', null])
  expect(sizes(hidden.targetGrid!.columns)).toHaveLength(2)
  const itself = await show(page, { html, css: '#target { display: grid }', xray: 'items' })
  expect([itself.container, itself.grid?.path]).toEqual(['0.0', '0.0'])
})

test('rules for the first and the last child stay true while it measures', async ({ page }) => {
  for (const css of ['i:last-child { min-height: 90px }', 'i:first-child { min-height: 90px }']) {
    const grid = await look(page, 'grid-template-columns: 1fr 1fr', nothing(4), css)
    expect([...sizes(grid.rows)].sort()).toEqual([40, 90])
  }
})

test('measuring leaves nothing behind', async ({ page }) => {
  const html = `<div id="target">${'<p style="color: red">Some words</p>'.repeat(12)}</div>`
  const css = `body { margin: 0 } p { transition: all 50ms; margin: 0; width: 50px }
    #target { display: grid; grid-template-columns: 1fr 1fr; width: 200px; height: 120px;
      overflow: auto; transition: all 50ms }`
  await show(page, { html, css })
  const target = bench(page).locator('#target')
  const state = () =>
    target.evaluate((target) => ({
      html: target.outerHTML,
      moving: document.getAnimations().length,
      top: target.scrollTop,
      height: target.scrollHeight,
    }))
  await target.evaluate((target) => (target.scrollTop = target.scrollHeight))
  const before = await state()
  expect(before.top).toBeGreaterThan(50)
  await show(page, { html, css, xray: 'items', around: true })
  expect(await state()).toEqual(before)
})

test('items that fill their cells are where the tracks say, whatever the styles', async ({
  page,
}) => {
  const containers = [
    'grid-template-columns: 1fr 2fr 80px; gap: 7px',
    'grid-template-columns: repeat(auto-fit, minmax(90px, 1fr)); gap: 3% 5px',
    'grid-template-columns: min-content auto fit-content(80px); justify-content: space-around',
    'grid-auto-flow: column; grid-auto-columns: 20%; height: 200px; align-content: end',
  ]
  const sets = [
    ['', 'grid-column: span 2', 'margin: 5px', 'padding: 9px'],
    ['grid-row: span 2', '', 'grid-column: 2 / span 2', '', ''],
  ]
  for (const container of containers)
    for (const items of sets) {
      const grid = await look(page, container, items)
      for (const { rect, margin, columns, rows } of grid.items) {
        const cells = (axis: GridAxis, [from, to]: number[]) => [
          axis.tracks[from!]!.start,
          axis.tracks[to! - 1]!.start + axis.tracks[to! - 1]!.size,
        ]
        const name = `${container} | ${items}`
        const [left, right] = cells(grid.columns, columns!)
        const [top, bottom] = cells(grid.rows, rows!)
        expect(rect.x - margin[3], name).toBeCloseTo(left!, 0)
        expect(rect.x + rect.width + margin[1], name).toBeCloseTo(right!, 0)
        expect(rect.y - margin[0], name).toBeCloseTo(top!, 0)
        expect(rect.y + rect.height + margin[2], name).toBeCloseTo(bottom!, 0)
      }
    }
})

test('it draws numbers, names and sizes, and never a name as HTML', async ({ page }) => {
  await look(
    page,
    String.raw`grid-template-columns: [main-start] 200px [\<b\>x] 1fr; grid-template-rows: 60px;
      grid-template-areas: 'side main'; gap: 10px`,
    ['', '', ''],
  )
  const drawn = await bench(page)
    .locator('html')
    .evaluate((html) => {
      const root = [...html.children].find((one) => one.shadowRoot)!.shadowRoot!
      const labels = [...root.querySelectorAll('div')].filter((one) => !one.children.length)
      return {
        text: labels.map((one) => one.textContent).filter(Boolean),
        tags: [...new Set([...root.querySelectorAll('*')].map((one) => one.localName))],
      }
    })
  // The style is ours: it hides the parts that somebody turned off.
  expect(drawn.tags).toEqual(['style', 'div'])
  for (const text of ['1 main-start', '3', 'side', 'main', '200', '290', '60', '40', 'auto 3'])
    expect(drawn.text).toContain(text)
  expect(drawn.text.some((text) => text?.includes('<b'))).toBe(true)
})
