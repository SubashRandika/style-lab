import type { Page } from '@playwright/test'
import { experiments } from '../src/content/experiments'
import type { Lesson } from '../src/content/lessons'
import { scenes } from '../src/content/scenes'
import { declarationsFor } from '../src/engines/css/source'
import { bench, show } from './bench'

const sceneOf = (experiment: string) => {
  const { scene } = experiments.find(({ id }) => id === experiment)!
  return scenes.find(({ id }) => id === scene)!
}

/** Shows CSS in the page of an experiment and returns everything measured there. */
export async function measure(page: Page, css: string, experiment: string) {
  const { html, base, target } = sceneOf(experiment)
  const declarations = declarationsFor(css, target).map(({ property, value }) => ({
    name: property,
    value,
  }))
  return show(page, { html, base, css, target, declarations })
}

/** The same, reduced to what most claims are about. */
export async function see(page: Page, css: string, experiment: string) {
  const { target, available, start, next } = await measure(page, css, experiment)
  const { rect } = target!
  const right = rect.x + rect.width
  const bottom = rect.y + rect.height
  return { ...target!, available, start, right, bottom, gap: next ? next.y - bottom : NaN }
}
export const startOf = (experiment: string) => experiments.find(({ id }) => id === experiment)!.css
export const read = (page: Page, selector: string, property: string) =>
  bench(page)
    .locator(selector)
    .first()
    .evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property)
export const boxOf = (page: Page, selector: string) =>
  bench(page)
    .locator(selector)
    .first()
    .evaluate((element) => {
      const { left, top, right, bottom, width, height } = element.getBoundingClientRect()
      return { left, top, right, bottom, width, height }
    })

/** The CSS a lesson shows for one of its mistakes or advanced points. */
export const shownIn =
  ({ mistakes, advanced = [] }: Lesson) =>
  (title: string) =>
    [...mistakes, ...advanced].find((one) => one.title === title)!.css!

/** The colours of the pixels in a part of the preview, as "r,g,b", row by row. */
export async function pixels(
  page: Page,
  clip: { x: number; y: number; width: number; height: number },
) {
  const image = (await page.screenshot({ clip, scale: 'css' })).toString('base64')
  return page.evaluate(async (data) => {
    const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0))
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
    const canvas = document.createElement('canvas')
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    const context = canvas.getContext('2d')!
    context.drawImage(bitmap, 0, 0)
    const { data: all } = context.getImageData(0, 0, bitmap.width, bitmap.height)
    return Array.from({ length: bitmap.height }, (_, y) =>
      Array.from({ length: bitmap.width }, (_, x) => {
        const at = (y * bitmap.width + x) * 4
        return `${all[at]},${all[at + 1]},${all[at + 2]}`
      }),
    )
  }, image)
}
