import { expect, type Page } from '@playwright/test'
import { experiments } from '../src/content/experiments'
import type { Lesson } from '../src/content/lessons'
import { scenes } from '../src/content/scenes'
import { pickedWith } from '../src/engines/css/picking'
import { declarationsFor } from '../src/engines/css/source'
import { changeOf, checkGoal, type Change } from '../src/engines/diagnostics/goals'
import { bench, resize, show } from './bench'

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
  return show(page, { html, base, css, target, declarations, around: true, pick: pickedWith(css) })
}

/** Checks the parts of a lesson that ask something, in every width a learner may see them. */
export async function checkLesson(
  page: Page,
  { experiment, predict, practice, comparison }: Lesson,
  answer: Change,
  solutions: string[],
) {
  const unmet = async (css: string) => {
    const result = await measure(page, css, experiment)
    return practice!.goals.filter((goal) => !checkGoal(goal, result).met)
  }
  // On a phone, beside open panels, and on a wide screen.
  for (const width of [360, 600, 1200]) {
    await resize(page, width)
    const before = await measure(page, startOf(experiment), experiment)
    const after = await measure(page, predict!.css, experiment)
    expect(changeOf(predict!.what, before, after)?.change, `${width}`).toBe(answer)

    expect(await unmet(practice!.css), `${width}`).not.toEqual([])
    for (const css of solutions) expect(await unmet(css), `${width} ${css}`).toEqual([])

    // Side by side, each version has half of the screen at most.
    if (width === 1200) continue
    const one = await measure(page, comparison!.a, experiment)
    const other = await measure(page, comparison!.b, experiment)
    const shown = ({ target, next, around, picked }: typeof one) => [
      target!.rect,
      target!.content,
      target!.items,
      next,
      picked?.paths,
      around?.lines.map(({ items }) => items.map(({ rect }) => rect)),
    ]
    expect(shown(one), `${width}`).not.toEqual(shown(other))
  }
}

/** The same, reduced to what most claims are about. */
export async function see(page: Page, css: string, experiment: string) {
  const { target, available, start, next } = await measure(page, css, experiment)
  const { rect } = target!
  const right = rect.x + rect.width
  const bottom = rect.y + rect.height
  // Without the last digits, where a sum of decimals is never exact.
  const gap = next ? Math.round((next.y - bottom) * 100) / 100 : NaN
  return { ...target!, available, start, right, bottom, gap }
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
