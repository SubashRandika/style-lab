import { expect, test, type Page } from '@playwright/test'
import { isCertain, judge } from '../src/engines/css/cascade'
import type { CascadeList } from '../src/engines/preview/messages'
import { bench, install, see, start } from './bench'

test.beforeEach(async ({ page }) => {
  await start(page)
  await install(page)
})

const html = `<section class="outer"><div class="card" id="card"><p id="target" class="text big">x</p></div></section>`

/** The winner by our rules, and whether the browser agrees. */
async function winner(page: Page, css: string, focus = 'color', markup = html) {
  const { lists, layers } = await see(page, 'cascade', { html: markup, css, focus })
  const [{ entries, now }] = lists as [CascadeList]
  const [first, second] = judge(entries, layers)
  return { first, reason: second?.beaten, certain: isCertain(first, now), now, lists }
}

const RED = 'rgb(255, 0, 0)'
/** In each, red wins, for this reason. */
const cases: [name: string, css: string, reason: string][] = [
  ['later code', `.text{color:blue} .big{color:red}`, 'order'],
  ['a class over types', `.text{color:red} section div p{color:blue}`, 'specificity'],
  ['an id over classes', `#target{color:red} .outer .card .text.big{color:blue}`, 'specificity'],
  ['the best in :is()', `:is(p,#none,#target){color:red} .text.big{color:blue}`, 'specificity'],
  ['nothing in :where()', `.text{color:red} :where(#target){color:blue}`, 'specificity'],
  [
    'only the part of a list that matches',
    `.text.big{color:red} #none,.text{color:blue}`,
    'specificity',
  ],
  ['!important over an id', `p{color:red!important} #target{color:blue}`, 'important'],
  ['no layer over a layer', `.text{color:red} @layer a{#target{color:blue}}`, 'layer'],
  [
    'the layer named last',
    `@layer a,b; @layer b{p{color:red}} @layer a{#target{color:blue}}`,
    'layer',
  ],
  [
    'with !important the layer named first',
    `@layer a,b; @layer a{p{color:red!important}} @layer b{#target{color:blue!important}}`,
    'layer',
  ],
  [
    'a layer over the layers in it',
    `@layer a{p{color:red} @layer b{#target{color:blue}}}`,
    'layer',
  ],
  [
    'layers in a layer in their order',
    `@layer a.b, a.c; @layer a.c{p{color:red}} @layer a.b{#target{color:blue}}`,
    'layer',
  ],
  ['a layer without a name', `@layer{p{color:blue}} @layer{p{color:red}}`, 'layer'],
  [
    'a layer that a container query names first',
    `.card{container-type:inline-size} @container (width<1px){@layer b{p{color:blue}}}
      @layer a{p{color:red}} @layer b{#target{color:blue}}`,
    'layer?',
  ],
  ['nesting', `.card{& .text{color:red}} .text{color:blue}`, 'specificity'],
  [
    'nesting counts its best parent',
    `#card,.none{.text{color:red}} .outer .text{color:blue}`,
    'specificity',
  ],
  [
    'declarations after a nested rule',
    `.text{color:blue;&.big{color:blue} color:red} p{color:blue}`,
    '?',
  ],
  [
    'a condition that is true',
    `.text{color:blue} @media (min-width:1px){.text{color:red}}`,
    'order',
  ],
  [
    'a condition that is false',
    `.text{color:red} @media (min-width:9999px){.text{color:blue}}`,
    '',
  ],
  ['a supported feature', `.text{color:blue} @supports (display:grid){.text{color:red}}`, 'order'],
  [
    'a container query in a rule',
    `.outer{container-type:inline-size} .card{.text{color:blue} @container (width>10px){.text{color:red}}}`,
    'order',
  ],
  [
    'a selector with a comma in quotes',
    `[class="text big"],[x="a,b"]{color:red} p{color:blue}`,
    'specificity',
  ],
]
for (const [name, css, reason] of cases)
  test(`wins: ${name}`, async ({ page }) => {
    const seen = await winner(page, css)
    const isRed = seen.now[0] === RED
    // Where browsers could differ, the browser still says who won.
    if (!reason.endsWith('?')) expect(seen.now).toEqual([RED])
    expect(seen.certain).toBe(true)
    expect(seen.first!.value).toBe(isRed ? 'red' : 'blue')
    if (reason && !reason.endsWith('?')) expect(seen.reason).toBe(reason)
  })

test('the closest scope wins before the order', async ({ page }) => {
  const markup = `<div class="light"><div class="dark"><p id="target">x</p></div></div>`
  const css = `@scope (.dark){p{color:red}} @scope (.light){p{color:blue}}`
  const { first, reason, certain, now } = await winner(page, css, 'color', markup)
  // Where the browser knows no @scope, there is nothing to win.
  test.skip(first === undefined, 'no @scope in this browser')
  expect(now).toEqual([RED])
  expect({ value: first!.value, near: first!.near, reason, certain }).toEqual({
    value: 'red',
    near: 1,
    reason: 'scope',
    certain: true,
  })
  const limited = `@scope (.light) to (.dark){p{color:blue}} p{color:red}`
  const after = await winner(page, limited, 'color', markup)
  expect(after.lists[0]!.entries).toHaveLength(1)
  expect(after.certain).toBe(true)
})

test('the style attribute wins over every selector, but not over !important', async ({ page }) => {
  const markup = html.replace('id="target"', 'id="target" style="color:red"')
  const inline = await winner(page, `#target{color:blue}`, 'color', markup)
  expect(inline).toMatchObject({ certain: true, reason: 'inline', first: { inline: true } })
  const beaten = await winner(page, `p{color:blue!important}`, 'color', markup)
  expect(beaten).toMatchObject({ certain: true, reason: 'important', first: { value: 'blue' } })
  expect(await bench(page).locator('#target').getAttribute('style')).toBe('color:red')
})

test('a value that is handed down names the element it comes from', async ({ page }) => {
  const css = `.outer{color:blue} .card{color:red;border:1px solid}`
  const { lists } = await winner(page, css)
  expect(lists[0]).toMatchObject({ entries: [], from: { path: '0.0', now: [RED] } })
  const border = await winner(page, css, 'border-top-width')
  expect(border.lists[0]!.from).toBeNull()
  // The browser gives a heading its own weight, so nothing is handed down.
  const heading = `<div id="bold"><h1 id="target">x</h1></div>`
  const weight = await winner(page, `#bold{font-weight:700}`, 'font-weight', heading)
  expect(weight.lists[0]!.from).toBeNull()
  expect(weight.lists[0]!.plain).toEqual(weight.now)
  // Also when it is the value that every page starts with.
  const black = await winner(page, `.card{color:black}`)
  expect(black.lists[0]!.from).toMatchObject({ path: '0.0' })
})

test('the parts of a shorthand can have different winners', async ({ page }) => {
  const css = `p{margin:10px 20px} .text{margin-left:5px} #none{margin:0}`
  const { lists } = await winner(page, css, 'margin')
  expect(lists.map(({ names, now, entries }) => [names, now, entries.length])).toEqual([
    [['margin-top', 'margin-right', 'margin-bottom'], ['10px', '20px', '10px'], 1],
    [['margin-left'], ['5px'], 2],
  ])
  expect(lists[0]!.entries[0]!.value).toBe('10px 20px')
})

test('a logical side competes with the physical one', async ({ page }) => {
  const css = `p{margin-left:5px} .text{margin-inline-start:9px}`
  const seen = await winner(page, css, 'margin-left')
  expect(seen).toMatchObject({ certain: true, reason: 'specificity', now: ['9px'] })
  const rtl = await winner(page, `${css} p{direction:rtl}`, 'margin-left')
  expect(rtl).toMatchObject({ certain: true, now: ['5px'] })
  expect(rtl.lists[0]!.entries).toHaveLength(1)
  const size = await winner(page, `p{width:50px} .text{inline-size:80px}`, 'width')
  expect(size).toMatchObject({ certain: true, now: ['80px'] })
})

test('variables, also in a shorthand', async ({ page }) => {
  const css = `.card{--c:red;--m:4px} p{color:var(--c);margin:var(--m)}`
  expect(await winner(page, css)).toMatchObject({ certain: true, first: { value: 'var(--c)' } })
  const margin = await winner(page, css, 'margin-left')
  expect(margin).toMatchObject({ certain: true, first: { value: 'var(--m)' }, now: ['4px'] })
  const own = await winner(page, css, '--c')
  expect(own.lists[0]).toMatchObject({ now: ['red'], from: { path: '0.0' } })
})

test('names no winner where our rules cannot tell', async ({ page }) => {
  const layered = `@layer a{p{color:blue}} p{color:revert-layer}`
  expect((await winner(page, layered)).certain).toBe(false)
  const moving = `@keyframes a{to{color:lime}} p{color:red;animation:a 100s infinite}`
  const { lists } = await winner(page, moving)
  expect(lists[0]!.moves).toBe(true)
})
