import { expect, test } from '@playwright/test'
import { bench, install, resize, see, start } from './bench'

test.beforeEach(async ({ page }) => {
  await start(page)
  await install(page)
})

const html = `<div class="card"><div class="inner"><p id="target">x</p></div></div>`
const base = `body{margin:0}`
const css = `.card{container:card / inline-size;width:300px;padding:10px;border:1px solid}
  #target{color:red}
  @media (min-width:500px){#target{color:green} @media (width < 700px){#target{margin:0}}}
  @media (max-width:30em){.card{width:200px}}
  @container card (min-width:250px){#target{font-size:20px}}
  @container (min-width:900px){#target{font-size:40px}}`

test('says which conditions are true, and changes with the width', async ({ page }) => {
  const seen = await see(page, 'responsive', { html, base, css })
  expect(seen.width).toBe(600)
  expect(seen.conditions.map(({ kind, on }) => [kind, on])).toEqual([
    ['media', true],
    ['media', true],
    ['media', false],
    ['container', true],
    ['container', false],
  ])
  expect(seen.breakpoints).toEqual([480, 500, 700])
  expect(seen.containers).toEqual([
    {
      path: '0',
      type: 'inline-size',
      name: 'card',
      width: 300,
      height: expect.any(Number),
      nearest: true,
    },
  ])
  await expect(bench(page).locator('#target')).toHaveCSS('font-size', '20px')

  await resize(page, 400)
  const narrow = await see(page, 'responsive', { html, base, css })
  expect(narrow.conditions.map(({ on }) => on)).toEqual([false, false, true, false, false])
  expect(narrow.containers[0]!.width).toBe(200)
})

test('queries inside a rule are found and asked for the right element', async ({ page }) => {
  const nested = `.card{container-type:inline-size;width:300px}
    #target{color:red;@container (width > 200px){color:green} @media (width > 9000px){color:blue}}`
  const { conditions } = await see(page, 'responsive', { html, base, css: nested })
  expect(conditions.map(({ kind, on }) => [kind, on])).toEqual([
    ['container', true],
    ['media', false],
  ])
  await expect(bench(page).locator('#target')).toHaveCSS('color', 'rgb(0, 128, 0)')
})
