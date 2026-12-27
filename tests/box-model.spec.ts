import { expect, test, type Page } from '@playwright/test'
import { experiments } from '../src/content/experiments'
import { boxSizing } from '../src/content/lessons/box-sizing'
import { scenes } from '../src/content/scenes'
import { bench, show, start } from './bench'

// Every claim the box model lessons make about what a learner sees, checked in the real browser.

/** Shows CSS in a lesson's own scene and returns what the target looks like there. */
async function see(page: Page, css: string, scene = 'product-card') {
  const { html, base, target } = scenes.find(({ id }) => id === scene)!
  const result = await show(page, { html, base, css, target })
  return { ...result.target!, available: result.available }
}
const shown = (title: string) =>
  [...boxSizing.mistakes, ...boxSizing.advanced!].find((one) => one.title === title)!.css!
const swap = (css: string) => css.replace('content-box', 'border-box')

test('box-sizing: the comparison differs in the way the text says', async ({ page }) => {
  await start(page)
  const a = await see(page, boxSizing.comparison!.a)
  const b = await see(page, boxSizing.comparison!.b)
  expect([a.content.width, a.rect.width]).toEqual([240, 288])
  expect([b.content.width, b.rect.width]).toEqual([192, 240])
  // Height follows the same rule, and margin is never included.
  const tall = (sizing: string) =>
    `.card { box-sizing: ${sizing}; height: 200px; padding: 20px; margin: 30px }`
  expect((await see(page, tall('content-box'))).rect.height).toBe(240)
  expect((await see(page, tall('border-box'))).rect.height).toBe(200)
})

test('box-sizing: without a width both values look the same', async ({ page }) => {
  await start(page)
  const css = '.card { box-sizing: content-box; padding: 20px; border: 4px solid }'
  expect((await see(page, css)).rect).toEqual((await see(page, swap(css))).rect)
})

test('box-sizing: padding on something 100% wide makes it stick out', async ({ page }) => {
  await start(page)
  const css = shown('Adding padding to something that is 100% wide')
  const box = await see(page, css)
  expect(box.rect.width).toBe(box.available + 48)
  const fixed = await see(page, swap(css))
  expect(fixed.rect.width).toBe(fixed.available)
  const without = await see(page, css.replace('width: 100%;', ''))
  expect(without.rect.width).toBe(without.available)
})

test('box-sizing: it is not inherited, and * leaves out ::before and ::after', async ({ page }) => {
  await start(page)
  const sizing = (selector: string, part?: string) =>
    bench(page)
      .locator(selector)
      .evaluate((element, pseudo) => getComputedStyle(element, pseudo).boxSizing, part)
  await see(page, '.card { box-sizing: border-box } .card::before { content: "" }')
  expect(await sizing('.card')).toBe('border-box')
  expect(await sizing('.card h2')).toBe('content-box')
  await see(page, '* { box-sizing: border-box } .card::before { content: "" }')
  expect(await sizing('.card h2')).toBe('border-box')
  expect(await sizing('.card', '::before')).toBe('content-box')
  const everywhere = shown('Using border-box everywhere')
  expect((await see(page, `${everywhere} .card::before { content: "" }`)).rect.width).toBe(240)
  expect(await sizing('.card', '::before')).toBe('border-box')
})

test('box-sizing: padding and border win when they need more than the width', async ({ page }) => {
  await start(page)
  const box = await see(page, shown('When padding and border do not fit'))
  expect([box.content.width, box.rect.width]).toEqual([0, 48])
})

test('box-sizing: max-width limits the content with content-box', async ({ page }) => {
  await start(page)
  const css = shown('Limits count the same way')
  expect((await see(page, css)).rect.width).toBe(248)
  expect((await see(page, swap(css))).rect.width).toBe(200)
})

test('box-sizing: the field sticks out of its form only with content-box', async ({ page }) => {
  await start(page)
  const { css, scene } = experiments.find(({ id }) => id === 'form-field')!
  const box = await see(page, css, scene)
  expect(box.rect.width).toBe(box.available + 32)
  const fixed = await see(page, swap(css), scene)
  expect(fixed.rect.width).toBe(fixed.available)
})

test('box-sizing: three thirds share a row only with border-box', async ({ page }) => {
  await start(page)
  const { css, scene } = experiments.find(({ id }) => id === 'plan-picker')!
  const rows = async (text: string) => {
    await see(page, text, scene)
    const tops = await bench(page)
      .locator('.plan')
      .evaluateAll((plans) => plans.map((plan) => plan.getBoundingClientRect().top))
    return new Set(tops).size
  }
  expect(await rows(css)).toBe(2)
  expect(await rows(swap(css))).toBe(1)
})
