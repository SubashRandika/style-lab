import { expect, test, type Page } from '@playwright/test'
import { experiments } from '../src/content/experiments'
import { properties } from '../src/content/experiments/properties'
import { lessons } from '../src/content/lessons'
import { aspectRatio } from '../src/content/lessons/aspect-ratio'
import { boxLayers } from '../src/content/lessons/box-layers'
import { boxSizing } from '../src/content/lessons/box-sizing'
import { interpolateSize } from '../src/content/lessons/interpolate-size'
import { intrinsicSizes } from '../src/content/lessons/intrinsic-sizes'
import { logicalSizes } from '../src/content/lessons/logical-sizes'
import { margin } from '../src/content/lessons/margin'
import { marginCollapsing } from '../src/content/lessons/margin-collapsing'
import { marginTrim } from '../src/content/lessons/margin-trim'
import { minAndMax } from '../src/content/lessons/min-and-max'
import { padding } from '../src/content/lessons/padding'
import { percentages } from '../src/content/lessons/percentages'
import { widthAndHeight } from '../src/content/lessons/width-and-height'
import { changeOf, checkGoal, type Change } from '../src/engines/diagnostics/goals'
import { bench, resize, show, start } from './bench'
import { boxOf, measure, pixels, read, see, shownIn, startOf } from './lesson'

// Every claim the box model lessons make about what a learner sees, checked in the real browser.

test.beforeEach(({ page }) => start(page))

// ---------------------------------------------------------------- every lesson

/** What the explanation after each prediction says. The app itself does not store an answer. */
const answers: Record<string, Change> = {
  'the-box': 'same',
  'width-and-height': 'more',
  padding: 'more',
  margin: 'same',
  'margin-collapsing': 'same',
  'box-sizing': 'less',
  percentages: 'same',
  'min-and-max': 'more',
  'intrinsic-sizes': 'more',
  'aspect-ratio': 'more',
  'logical-sizes': 'less',
}
const solutions: Record<string, string[]> = {
  'the-box': [
    '.card { width: 240px; padding: 24px; border: 2px solid; margin: 32px }',
    '.card { padding: 24px; border: 2px solid; margin: 32px }',
  ],
  'width-and-height': [
    '.card { width: 220px; padding: 20px }',
    '.card { box-sizing: border-box; width: 260px; min-height: 60px; padding: 20px }',
  ],
  padding: [
    '.card { width: 240px; padding: 30px }',
    '.card { box-sizing: border-box; width: 300px; padding: 8px 40px 8px 20px }',
  ],
  margin: [
    '.card { width: 240px; margin: 0 auto 40px; padding: 20px }',
    '.card { width: 240px; margin: 0 auto; padding: 20px } .next { margin-top: 40px }',
  ],
  'margin-collapsing': [
    '.intro { margin-bottom: 32px }',
    '.intro { margin-bottom: 16px } .story { display: grid }',
  ],
  'box-sizing': [
    '.card { box-sizing: border-box; width: 300px; padding: 24px; border: 4px solid }',
    '.card { width: 244px; padding: 24px; border: 4px solid }',
  ],
  percentages: [
    '.bar { box-sizing: border-box; width: 75%; padding: 4px 8px }',
    '.bar { width: calc(75% - 16px); padding: 4px 8px }',
  ],
  'min-and-max': [
    '.story { box-sizing: border-box; max-width: 320px; min-height: 240px; padding: 16px }',
    '.story { max-width: 288px; min-height: 208px; padding: 16px }',
  ],
  'intrinsic-sizes': ['.notice { width: min-content; padding: 12px }'],
  'aspect-ratio': [
    '.photo { width: 240px; aspect-ratio: 4 / 3 }',
    '.photo { height: 180px; aspect-ratio: 4 / 3 }',
  ],
  'logical-sizes': [
    '.quote { direction: rtl; padding-inline: 32px 8px }',
    '.quote { direction: rtl; padding-left: 8px; padding-right: 32px }',
  ],
}
const full = lessons.filter(({ module, tier }) => module === 'box-model' && tier === 'full')

test('every full lesson is checked below', () => {
  const slugs = full.map(({ slug }) => slug).sort()
  expect(Object.keys(answers).sort()).toEqual(slugs)
  expect(Object.keys(solutions).sort()).toEqual(slugs)
})

for (const { slug, experiment, predict, practice, comparison } of full)
  test(`${slug}: the prediction, the task and the comparison do what they say`, async ({
    page,
  }) => {
    const unmet = async (css: string) => {
      const result = await measure(page, css, experiment)
      return practice!.goals.filter((goal) => !checkGoal(goal, result).met)
    }
    // On a phone, beside open panels, and on a wide screen.
    for (const width of [360, 600, 1200]) {
      await resize(page, width)
      const before = await measure(page, startOf(experiment), experiment)
      const after = await measure(page, predict!.css, experiment)
      expect(changeOf(predict!.what, before, after)?.change, `${width}`).toBe(answers[slug])

      expect(await unmet(practice!.css), `${width}`).not.toEqual([])
      for (const css of solutions[slug]!) expect(await unmet(css), `${width} ${css}`).toEqual([])

      // Side by side, each version has half of the screen at most.
      if (width === 1200) continue
      const [a, b] = [comparison!.a, comparison!.b]
      const one = await measure(page, a, experiment)
      const other = await measure(page, b, experiment)
      expect([one.target!.rect, one.target!.content, one.next], `${width}`).not.toEqual([
        other.target!.rect,
        other.target!.content,
        other.next,
      ])
    }
  })

test('the browser accepts every value the controls offer', async ({ page }) => {
  // These two are not in every browser, and their lessons say so.
  const known = properties.filter(({ property }) => !/margin-trim|interpolate-size/.test(property))
  const offered = known.flatMap(({ property, control }) =>
    (control.type === 'choice'
      ? control.options.map(({ value }) => value)
      : control.type === 'length'
        ? [...control.keywords, ...control.units.map(({ unit, start }) => `${start}${unit}`)]
        : []
    ).map((value) => [property, value] as const),
  )
  const refused = await page.evaluate(
    (all) => all.filter(([property, value]) => !CSS.supports(property, value)),
    offered,
  )
  expect(refused).toEqual([])
})

test('every experiment starts with something to see', async ({ page }) => {
  for (const { id, css } of experiments) {
    const { target } = await measure(page, css, id)
    expect(target!.rect.width, id).toBeGreaterThan(0)
    expect(target!.rect.height, id).toBeGreaterThan(0)
  }
})

// ---------------------------------------------------------------- box-sizing

const shown = shownIn(boxSizing)
const swap = (css: string) => css.replace('content-box', 'border-box')

test('box-sizing: the comparison differs in the way the text says', async ({ page }) => {
  const a = await see(page, boxSizing.comparison!.a, 'box-sizing')
  const b = await see(page, boxSizing.comparison!.b, 'box-sizing')
  expect([a.content.width, a.rect.width]).toEqual([240, 288])
  expect([b.content.width, b.rect.width]).toEqual([192, 240])
  // Height follows the same rule, and margin is never included.
  const tall = (sizing: string) =>
    `.card { box-sizing: ${sizing}; height: 200px; padding: 20px; margin: 30px }`
  expect((await see(page, tall('content-box'), 'box-sizing')).rect.height).toBe(240)
  expect((await see(page, tall('border-box'), 'box-sizing')).rect.height).toBe(200)
})

test('box-sizing: without a width both values look the same', async ({ page }) => {
  const css = '.card { box-sizing: content-box; padding: 20px; border: 4px solid }'
  expect((await see(page, css, 'box-sizing')).rect).toEqual(
    (await see(page, swap(css), 'box-sizing')).rect,
  )
})

test('box-sizing: padding on something 100% wide makes it stick out', async ({ page }) => {
  const css = shown('Adding padding to something that is 100% wide')
  const box = await see(page, css, 'box-sizing')
  expect(box.rect.width).toBe(box.available + 48)
  const fixed = await see(page, swap(css), 'box-sizing')
  expect(fixed.rect.width).toBe(fixed.available)
  const without = await see(page, css.replace('width: 100%;', ''), 'box-sizing')
  expect(without.rect.width).toBe(without.available)
})

test('box-sizing: it is not inherited, and * leaves out ::before and ::after', async ({ page }) => {
  const sizing = (selector: string, part?: string) =>
    bench(page)
      .locator(selector)
      .evaluate((element, pseudo) => getComputedStyle(element, pseudo).boxSizing, part)
  await see(page, '.card { box-sizing: border-box } .card::before { content: "" }', 'box-sizing')
  expect(await sizing('.card')).toBe('border-box')
  expect(await sizing('.card h2')).toBe('content-box')
  await see(page, '* { box-sizing: border-box } .card::before { content: "" }', 'box-sizing')
  expect(await sizing('.card h2')).toBe('border-box')
  expect(await sizing('.card', '::before')).toBe('content-box')
  const everywhere = shown('Using border-box everywhere')
  expect(
    (await see(page, `${everywhere} .card::before { content: "" }`, 'box-sizing')).rect.width,
  ).toBe(240)
  expect(await sizing('.card', '::before')).toBe('border-box')
})

test('box-sizing: padding and border win when they need more than the width', async ({ page }) => {
  const box = await see(page, shown('When padding and border do not fit'), 'box-sizing')
  expect([box.content.width, box.rect.width]).toEqual([0, 48])
})

test('box-sizing: max-width limits the content with content-box', async ({ page }) => {
  const css = shown('Limits count the same way')
  expect((await see(page, css, 'box-sizing')).rect.width).toBe(248)
  expect((await see(page, swap(css), 'box-sizing')).rect.width).toBe(200)
})

test('box-sizing: the field sticks out of its form only with content-box', async ({ page }) => {
  const css = startOf('form-field')
  const box = await see(page, css, 'form-field')
  expect(box.rect.width).toBe(box.available + 32)
  const fixed = await see(page, swap(css), 'form-field')
  expect(fixed.rect.width).toBe(fixed.available)
})

test('box-sizing: three thirds share a row only with border-box', async ({ page }) => {
  const css = startOf('plan-picker')
  const rows = async (text: string) => {
    await see(page, text, 'plan-picker')
    const tops = await bench(page)
      .locator('.plan')
      .evaluateAll((plans) => plans.map((plan) => plan.getBoundingClientRect().top))
    return new Set(tops).size
  }
  expect(await rows(css)).toBe(2)
  expect(await rows(swap(css))).toBe(1)
})

// ---------------------------------------------------------------- the box and its layers

test('the box: margin moves the card, and only padding makes it bigger', async ({ page }) => {
  const card = await see(page, startOf('box-layers'), 'box-layers')
  expect(card.rect.width).toBe(288)
  // A press in the margin does not reach the card.
  const hit = await bench(page)
    .locator('.card')
    .evaluate((element) => {
      const { left, top } = element.getBoundingClientRect()
      return [left - 10, left + 10].map((x) => document.elementFromPoint(x, top + 50) === element)
    })
  expect(hit).toEqual([false, true])
  const mistake = shownIn(boxLayers)('Using margin to make a button bigger')
  expect((await see(page, mistake, 'box-layers')).rect.width).toBe(248)
  // The text has the same room in both versions of the comparison.
  const { a, b } = boxLayers.comparison!
  const [one, other] = [await see(page, a, 'box-layers'), await see(page, b, 'box-layers')]
  expect([one.content.x, one.content.y]).toEqual([other.content.x, other.content.y])
  expect(one.rect.width - other.rect.width).toBe(80)
})

test('the box: a border needs a style, and an outline takes no space', async ({ page }) => {
  const layers = shownIn(boxLayers)
  const bare = await see(page, layers('A border that does not show'), 'box-layers')
  expect(bare.rect.width).toBe(280)
  const card = await measure(page, startOf('box-layers'), 'box-layers')
  const lined = await measure(page, layers('An outline is not a layer'), 'box-layers')
  expect(await read(page, '.card', 'outline-width')).toBe('8px')
  expect([lined.target!.rect, lined.next]).toEqual([card.target!.rect, card.next])
})

test('the box: the background reaches the outer edge of the border, but not the margin', async ({
  page,
}) => {
  const css = shownIn(boxLayers)('The background reaches under the border')
  const { rect } = await see(page, css, 'box-layers')
  const inside = await pixels(page, { x: rect.x + 1, y: rect.y + 1, width: 200, height: 6 })
  expect(new Set(inside.flat())).toContain('223,230,240')
  expect(new Set(inside.flat())).not.toContain('255,255,255')
  const outside = await pixels(page, { x: rect.x + 1, y: rect.y - 14, width: 200, height: 6 })
  expect([...new Set(outside.flat())]).toEqual(['255,255,255'])
})

// ---------------------------------------------------------------- width and height

test('width and height: less width gives more lines, and a fixed height does not follow', async ({
  page,
}) => {
  const heights: number[] = []
  for (const width of [400, 200, 120])
    heights.push((await see(page, `.card { width: ${width}px }`, 'width')).rect.height)
  expect(heights).toEqual([...heights].sort((a, b) => a - b))
  expect(heights[2]).toBeGreaterThan(heights[0]!)
  for (const css of [
    '.card { width: 280px; height: 60px; padding: 20px }',
    shownIn(widthAndHeight)('Fixing the height of something with text in it'),
    startOf('notice-height'),
  ])
    expect(
      (await see(page, css, css.includes('notice') ? 'notice-height' : 'width')).overflow.y,
    ).toBeGreaterThan(0)
  const { a, b } = widthAndHeight.comparison!
  const [wide, narrow] = [await see(page, a, 'width'), await see(page, b, 'width')]
  expect(wide.rect.width).toBe(wide.available)
  expect(narrow.rect.height).toBeGreaterThan(wide.rect.height)
})

test('width and height: a link takes them only when it is no longer inline', async ({ page }) => {
  const size = async (display: string) => {
    const { target } = await show(page, {
      html: '<p>See <a id="target">the jacket</a> now</p>',
      css: `#target { display: ${display}; width: 200px; height: 80px }`,
    })
    const line = await bench(page)
      .locator('p')
      .evaluate((p) => p.childNodes[2]!.textContent)
    return { ...target!.rect, line }
  }
  const inline = await size('inline')
  expect(inline.width).toBeLessThan(200)
  expect(inline.height).toBeLessThan(80)
  const block = await size('inline-block')
  expect([block.width, block.height]).toEqual([200, 80])
  expect(block.x).toBeCloseTo(inline.x, 1)
})

test('width and height: auto makes room for margin and padding, 100% does not', async ({
  page,
}) => {
  const css = shownIn(widthAndHeight)('auto is not the same as 100%')
  const full = await see(page, css, 'width')
  expect(full.rect.width).toBe(full.available + 40)
  const auto = await see(page, css.replace('width: 100%', 'width: auto'), 'width')
  expect([auto.rect.x, auto.right]).toEqual([auto.start + 20, auto.start + auto.available - 20])
  const long = await see(
    page,
    shownIn(widthAndHeight)('A word that is wider than its box'),
    'width',
  )
  expect(long.overflow.x).toBeGreaterThan(0)
})

// ---------------------------------------------------------------- padding

test('padding: the order of values, percentages and negative values', async ({ page }) => {
  const claim = shownIn(padding)
  const two = await see(page, claim('Mixing up the order of two values'), 'padding')
  expect(two.padding).toEqual([40, 8, 40, 8])
  const four = await see(page, '.card { padding: 1px 2px 3px 4px }', 'padding')
  expect(four.padding).toEqual([1, 2, 3, 4])
  const share = await see(
    page,
    claim('A percentage counts from the width, also above and below'),
    'padding',
  )
  for (const side of share.padding) expect(side).toBeCloseTo(share.available / 10, 1)
  const negative = await see(page, claim('Padding cannot be negative'), 'padding')
  expect(negative.padding).toEqual([0, 0, 0, 0])
})

test('padding: it grows the coloured box, and a press on it counts', async ({ page }) => {
  const plain = await see(page, startOf('padding'), 'padding')
  const apart = await see(
    page,
    shownIn(padding)('Using padding to keep two boxes apart'),
    'padding',
  )
  expect(apart.rect.height).toBe(plain.rect.height + 40)
  const color = await pixels(page, {
    x: apart.rect.x + 5,
    y: apart.bottom - 10,
    width: 9,
    height: 5,
  })
  expect([...new Set(color.flat())]).toEqual(['223,230,240'])
  const { a, b } = padding.comparison!
  const [one, other] = [await see(page, a, 'padding'), await see(page, b, 'padding')]
  expect(other.rect.width - one.rect.width).toBe(24)
  expect(one.rect.height - other.rect.height).toBe(24)
  // The button of the example: too small at first, comfortable with padding. A press on padding counts.
  expect((await see(page, startOf('easy-button'), 'easy-button')).rect.height).toBeLessThan(44)
  const button = await see(page, '.buy { padding: 10px 16px }', 'easy-button')
  expect(button.rect.height).toBeGreaterThanOrEqual(43)
  const pressed = await bench(page)
    .locator('.buy')
    .evaluate((element) => {
      const { left, top } = element.getBoundingClientRect()
      return document.elementFromPoint(left + 3, top + 3) === element
    })
  expect(pressed).toBe(true)
})

test('padding: border-box keeps the width', async ({ page }) => {
  const css = '.card { box-sizing: border-box; width: 280px; padding: 40px }'
  expect((await see(page, css, 'padding')).rect.width).toBe(280)
})

// ---------------------------------------------------------------- margin

test('margin: auto centres only sideways, and only a box that leaves space', async ({ page }) => {
  const claim = shownIn(margin)
  const wide = await see(page, claim('Centring something that has no width'), 'margin')
  expect(wide.margin).toEqual([0, 0, 0, 0])
  expect(wide.rect.width).toBe(wide.available)
  const both = await see(page, claim('Expecting auto to centre up and down'), 'margin')
  expect([both.margin[0], both.margin[2]]).toEqual([0, 0])
  expect(both.margin[1]).toBe(both.margin[3])
  expect(both.margin[1]).toBeGreaterThan(0)
  const one = await see(page, claim('auto on one side only'), 'margin')
  expect(one.right).toBe(one.start + one.available)
  const column = await see(page, startOf('centred-column'), 'centred-column')
  expect(column.content.width).toBe(360)
  expect(column.margin[1]).toBe(column.margin[3])
  await see(page, startOf('far-end'), 'far-end')
  const [nav, bag] = [await boxOf(page, '.links'), await boxOf(page, '.bag')]
  expect(bag.right).toBeCloseTo(nav.right, 1)
})

test('margin: negative values pull a neighbour closer, or make a box wider', async ({ page }) => {
  const over = await see(page, margin.predict!.css, 'margin')
  expect(over.gap).toBeCloseTo(-24, 1)
  const sides = await see(
    page,
    shownIn(margin)('Negative margins at the sides make a box wider'),
    'margin',
  )
  expect(sides.rect.width).toBe(sides.available + 24)
})

test('margin: the comparison moves the next text equally far', async ({ page }) => {
  const { a, b } = margin.comparison!
  const [one, other] = [await measure(page, a, 'margin'), await measure(page, b, 'margin')]
  expect(one.next!.y).toBeCloseTo(other.next!.y, 1)
  expect(other.target!.rect.height - one.target!.rect.height).toBeCloseTo(40, 1)
  // auto centres in both directions inside a flex or grid container.
  for (const display of ['flex', 'grid']) {
    const { target } = await show(page, {
      html: '<div id="around"><div id="target"></div></div>',
      css: `body { margin: 0 } #around { display: ${display}; width: 200px; height: 200px } #target { width: 50px; height: 50px; margin: auto }`,
    })
    expect(target!.rect).toMatchObject({ x: 75, y: 75 })
  }
})

// ---------------------------------------------------------------- margins that collapse

test('collapsing: the larger margin decides, and a grid keeps both', async ({ page }) => {
  const gap = async (css: string) => (await see(page, css, 'margin-collapsing')).gap
  for (const [below, space] of [
    [0, 16],
    [8, 16],
    [16, 16],
    [17, 17],
    [40, 40],
  ])
    expect(await gap(`.intro { margin-bottom: ${below}px }`), `${below}`).toBeCloseTo(space!, 1)
  const claim = shownIn(marginCollapsing)
  expect(await gap(claim('Adding the two margins up'))).toBeCloseTo(24, 1)
  expect(await gap(claim('Changing the smaller of the two'))).toBeCloseTo(16, 1)
  expect(await gap(claim('With a negative margin it is a sum'))).toBeCloseTo(6, 1)
  expect(await gap(marginCollapsing.comparison!.a)).toBeCloseTo(24, 1)
  expect(await gap(marginCollapsing.comparison!.b)).toBeCloseTo(40, 1)
  expect(
    await gap('.intro { margin-bottom: 24px } .story { display: flex; flex-direction: column }'),
  ).toBeCloseTo(40, 1)
  // gap comes on top of both margins, because nothing collapses there.
  expect(
    await gap('.intro { margin-bottom: 24px } .story { display: grid; gap: 10px }'),
  ).toBeCloseTo(50, 1)
})

test('collapsing: the margin of a first child leaves its parent, unless something is between', async ({
  page,
}) => {
  const css = shownIn(marginCollapsing)('A parent and its first child')
  await see(page, css, 'margin-collapsing')
  const inside = async () => (await boxOf(page, 'h1')).top - (await boxOf(page, '.story')).top
  expect(await inside()).toBe(0)
  expect(await read(page, 'h1', 'margin-top')).toBe('40px')
  for (const [fix, space] of [
    ['display: flow-root', 40],
    ['padding-top: 1px', 41],
    ['border-top: 1px solid', 41],
    ['display: flex; flex-direction: column', 40],
  ] as const) {
    await see(page, `${css} .story { ${fix} }`, 'margin-collapsing')
    expect(await inside(), fix).toBe(space)
  }
  // The example says the same about a heading in a coloured box.
  const box = await see(page, startOf('escaping-margin'), 'escaping-margin')
  expect(box.items[0]!.y).toBe(box.rect.y)
  const kept = await see(page, '.tip { display: flow-root }', 'escaping-margin')
  expect(kept.items[0]!.y - kept.rect.y).toBeCloseTo(16, 1)
})

test('collapsing: margins at the sides never collapse', async ({ page }) => {
  await show(page, {
    html: '<div><i id="target"></i><b></b></div>',
    css: 'div { font-size: 0 } i, b { display: inline-block; width: 20px; height: 20px; margin: 0 15px }',
  })
  const [one, other] = [await boxOf(page, 'i'), await boxOf(page, 'b')]
  expect(other.left - one.right).toBe(30)
})

// ---------------------------------------------------------------- percentages

test('percentages: a width counts from the content area of the parent', async ({ page }) => {
  const claim = shownIn(percentages)
  const bar = await see(page, startOf('percentage-sizes'), 'percentage-sizes')
  expect(bar.content.width).toBeCloseTo(bar.available * 0.6, 1)
  expect(bar.rect.width).toBeCloseTo(bar.available * 0.6 + 16, 1)
  await see(page, claim('Taking 50% for half of the window'), 'percentage-sizes')
  const track = await boxOf(page, '.track')
  const order = await boxOf(page, '.order')
  expect((await boxOf(page, '.bar')).width).toBeCloseTo(track.width / 2, 1)
  expect(track.width).toBeCloseTo((order.width - 32) / 2, 1)
  const inside = await see(
    page,
    claim('The padding of the parent does not count'),
    'percentage-sizes',
  )
  const padded = await boxOf(page, '.track')
  expect(inside.rect.x).toBe(padded.left + 8)
  expect(inside.right).toBe(padded.right - 8)
  const rest = await see(page, claim('A share minus something fixed'), 'percentage-sizes')
  expect(rest.rect.width).toBeCloseTo(rest.available - 80, 1)
})

test('percentages: a height needs a parent with a height, and the frame notices when it has none', async ({
  page,
}) => {
  const { a, b } = percentages.comparison!
  const auto = await see(page, startOf('percentage-sizes'), 'percentage-sizes')
  const none = await measure(page, a, 'percentage-sizes')
  expect(none.target!.rect.height).toBe(auto.rect.height)
  expect(none.emptyPercentage).toBe(true)
  const some = await measure(page, b, 'percentage-sizes')
  expect(some.target!.content.height).toBe(40)
  expect(some.emptyPercentage).toBe(false)
  // Not mistaken for it: a minimum that wins, or a share that happens to fit the content.
  const css = '.bar { height: 10%; min-height: 60px } .track { height: 80px }'
  expect((await measure(page, css, 'percentage-sizes')).emptyPercentage).toBe(false)
  const fits = `.bar { height: 100% } .track { height: ${auto.content.height}px }`
  expect((await measure(page, fits, 'percentage-sizes')).emptyPercentage).toBe(false)
  // Looking for it leaves nothing behind.
  await expect(bench(page).locator('.bar')).not.toHaveAttribute('style')
  // Flexbox and Grid stretch the child instead.
  for (const display of ['flex', 'grid']) {
    const stretched = `.bar { width: 60% } .track { display: ${display}; min-height: 80px }`
    expect((await see(page, stretched, 'percentage-sizes')).rect.height, display).toBe(80)
  }
})

// ---------------------------------------------------------------- minimum and maximum

test('limits: the width follows until it reaches one, and the minimum wins', async ({ page }) => {
  const width = async (css: string) => (await see(page, css, 'min-and-max')).content.width
  const start = startOf('min-and-max')
  expect(await width(start)).toBe(360)
  expect(await width(start.replace('90%', '10%'))).toBe(200)
  expect(await width(start.replace('90%', '50%'))).toBeCloseTo(276, 1)
  expect(await width(minAndMax.predict!.css)).toBe(400)
  const line = shownIn(minAndMax)('All three in one line')
  expect(await width(line)).toBe(360)
  expect(await width(line.replace('90%', '10%'))).toBe(200)
  expect(await width(line.replace('90%', '50%'))).toBeCloseTo(276, 1)
})

test('limits: what max-width and max-height do not do', async ({ page }) => {
  const claim = shownIn(minAndMax)
  const { a, b } = minAndMax.comparison!
  const fixed = await see(page, a, 'min-and-max')
  expect(fixed.rect.width).toBeGreaterThan(fixed.available)
  const gives = await see(page, b, 'min-and-max')
  expect(gives.rect.width).toBe(gives.available)
  const useless = await see(
    page,
    claim('A maximum beside a fixed width of the same size'),
    'min-and-max',
  )
  expect(useless.rect).toEqual(fixed.rect)
  const cut = await see(page, claim('Expecting max-height to cut the text off'), 'min-and-max')
  expect(cut.content.height).toBe(60)
  expect(cut.overflow.y).toBeGreaterThan(0)
  const css = claim('A height that can only grow')
  expect((await see(page, css, 'min-and-max')).content.height).toBe(240)
  const long = await see(page, css.replace('280px', '60px'), 'min-and-max')
  expect(long.content.height).toBeGreaterThan(240)
  const notice = await see(
    page,
    '.notice { width: 260px; min-height: 48px; padding: 12px }',
    'notice-height',
  )
  expect(notice.overflow.y).toBe(0)
})

// ---------------------------------------------------------------- sizes from the content

test('content sizes: the three keywords, and where each of them stops', async ({ page }) => {
  const of = (value: string) => see(page, `.notice { width: ${value} }`, 'intrinsic-sizes')
  const [least, most, fit] = [
    await of('min-content'),
    await of('max-content'),
    await of('fit-content'),
  ]
  // One line, however long. The text is longer than this page is wide.
  expect(most.rect.height).toBeLessThan(least.rect.height)
  expect(most.rect.width).toBeGreaterThan(most.available)
  expect(fit.rect.width).toBe(fit.available)
  // As wide as the longest word: nothing sticks out, and one pixel less would change that.
  expect(least.overflow.x).toBe(0)
  const less = await of(`${Math.floor(least.rect.width) - 2}px`)
  expect(less.overflow.x).toBeGreaterThan(0)
  // For a short text fit-content is the same as max-content, and smaller than a normal block.
  const tag = (value: string) =>
    see(page, `.tag { width: ${value}; padding: 2px 10px }`, 'status-label')
  const label = await tag('fit-content')
  expect(label.rect.width).toBe((await tag('max-content')).rect.width)
  const block = await tag('auto')
  expect(block.rect.width).toBe(block.available)
  expect(label.rect.width).toBeLessThan(block.rect.width / 2)
})

test('content sizes: as a limit, as a height, and what fits by itself', async ({ page }) => {
  const claim = shownIn(intrinsicSizes)
  const limit = await see(page, claim('As a limit'), 'intrinsic-sizes')
  expect(limit.content.width).toBeGreaterThan(20)
  expect(limit.overflow.x).toBe(0)
  const css = claim('Heights already work like this')
  const auto = await see(page, css.replace('min-content', 'auto'), 'intrinsic-sizes')
  for (const value of ['min-content', 'max-content', 'fit-content']) {
    const same = await see(page, css.replace('min-content', value), 'intrinsic-sizes')
    expect(same.rect.height, value).toBe(auto.rect.height)
  }
  const inline = await see(
    page,
    claim('Using inline-block only to make a box smaller'),
    'intrinsic-sizes',
  )
  expect(inline.rect.x).toBe(inline.start)
  const middle = await see(
    page,
    '.notice { width: fit-content; max-width: 200px; margin: 0 auto }',
    'intrinsic-sizes',
  )
  expect(middle.rect.x - middle.start).toBeCloseTo(
    middle.start + middle.available - middle.right,
    0,
  )
  const button = await see(page, startOf('easy-button'), 'easy-button')
  const label = await see(page, '.buy { padding: 2px 4px; width: fit-content }', 'easy-button')
  expect(button.rect.width).toBe(label.rect.width)
})

// ---------------------------------------------------------------- aspect-ratio

const shape = ({ rect }: { rect: { width: number; height: number } }) => rect.width / rect.height
/** Pictures appear a moment after the page they are on. */
const loaded = (page: Page) =>
  expect
    .poll(() =>
      bench(page)
        .locator('img')
        .evaluate((image) => (image as HTMLImageElement).naturalWidth),
    )
    .toBe(300)

test('aspect-ratio: the browser works out the size that is left', async ({ page }) => {
  const claim = shownIn(aspectRatio)
  const wide = await see(page, startOf('aspect-ratio'), 'aspect-ratio')
  expect(shape(wide)).toBeCloseTo(16 / 9, 2)
  const tall = await see(page, '.photo { height: 90px; aspect-ratio: 16 / 9 }', 'aspect-ratio')
  expect([tall.rect.width, tall.rect.height]).toEqual([160, 90])
  const both = await see(page, claim('Setting the width and the height as well'), 'aspect-ratio')
  expect([both.rect.width, both.rect.height]).toEqual([200, 200])
  const css = claim('The ratio follows box-sizing')
  const whole = await see(page, css, 'aspect-ratio')
  expect([whole.rect.width, whole.rect.height]).toEqual([240, 135])
  const content = await see(
    page,
    swap(css.replace('border-box', 'content-box')).replace('border-box', 'content-box'),
    'aspect-ratio',
  )
  expect([content.content.width, content.content.height]).toEqual([240, 135])
  const limited = '.photo { width: 160px; aspect-ratio: 16 / 9; min-height: 120px }'
  expect((await see(page, limited, 'aspect-ratio')).rect.height).toBe(120)
  const round = await see(page, startOf('round-portrait'), 'round-portrait')
  expect([round.rect.width, round.rect.height]).toEqual([80, 80])
})

test('aspect-ratio: a picture keeps its own shape, is stretched, or is cut', async ({ page }) => {
  /** How much wider the white sun is than it is tall, counted in pixels. */
  const sun = async (css: string) => {
    await see(page, css, 'aspect-ratio')
    await loaded(page)
    const { rect } = await see(page, css, 'aspect-ratio')
    const rows = await pixels(page, { ...rect, height: Math.floor(rect.height) })
    const white = rows.map((row) => row.filter((color) => color === '255,255,255').length)
    return Math.max(...white) / white.filter((count) => count > 0).length
  }
  const { a, b } = aspectRatio.comparison!
  expect(await sun(a)).toBeCloseTo(1, 1)
  expect(shape(await see(page, a, 'aspect-ratio'))).toBeCloseTo(1.5, 2)
  expect(await sun(b)).toBeCloseTo(1, 1)
  expect(shape(await see(page, b, 'aspect-ratio'))).toBeCloseTo(1, 2)
  expect(await sun(shownIn(aspectRatio)('Forgetting object-fit on a picture'))).toBeCloseTo(
    2 / 3,
    1,
  )
})

test('aspect-ratio: text can make the box taller, unless min-height is 0', async ({ page }) => {
  const box = (more: string) =>
    show(page, {
      html: '<div id="target">We cut every lining by hand, one after the other, and that takes time.</div>',
      css: `#target { width: 100px; aspect-ratio: 2 / 1; ${more} }`,
    })
  expect((await box('')).target!.rect.height).toBeGreaterThan(50)
  const { target } = await box('min-height: 0')
  expect(target!.rect.height).toBe(50)
  expect(target!.overflow.y).toBeGreaterThan(0)
})

// ---------------------------------------------------------------- logical sizes

test('logical sides: start and end follow the text, left and right do not', async ({ page }) => {
  const claim = shownIn(logicalSizes)
  const start = startOf('logical-spacing')
  expect((await see(page, start, 'logical-spacing')).padding).toEqual([8, 0, 8, 24])
  const rtl = await see(page, start.replace('ltr', 'rtl'), 'logical-spacing')
  expect(rtl.padding).toEqual([8, 24, 8, 0])
  // The dark line is on the same side as the start.
  expect(rtl.border).toEqual([0, 4, 0, 0])
  const down = await see(page, `${start} .quote { writing-mode: vertical-rl }`, 'logical-spacing')
  expect([down.padding[0], down.border[0]]).toEqual([24, 4])
  const mixed = claim('Mixing left with start')
  expect((await see(page, mixed, 'logical-spacing')).padding).toEqual([8, 8, 8, 40])
  const english = await see(page, mixed.replace('rtl', 'ltr'), 'logical-spacing')
  expect(english.padding).toEqual([8, 0, 8, 8])
  const ends = await see(page, claim('Both ends in one line'), 'logical-spacing')
  expect(ends.padding).toEqual([8, 24, 8, 8])
  const { a, b } = logicalSizes.comparison!
  expect((await see(page, a, 'logical-spacing')).padding).toEqual([8, 0, 8, 24])
  expect((await see(page, b, 'logical-spacing')).padding).toEqual([8, 24, 8, 0])
})

test('logical sizes: inline-size is the height of vertical text', async ({ page }) => {
  const flat = await see(page, '.quote { inline-size: 160px; block-size: 90px }', 'logical-spacing')
  expect([flat.content.width, flat.content.height]).toEqual([160, 90])
  const css = shownIn(logicalSizes)('Sizes turn with the text')
  expect((await see(page, css, 'logical-spacing')).content.height).toBe(160)
  const limited = `${css} .quote { max-inline-size: 100px; min-block-size: 150px }`
  const { content } = await see(page, limited, 'logical-spacing')
  expect([content.width, content.height]).toEqual([150, 100])
  const spaced = '.quote { margin-inline: 1px 2px; margin-block: 3px 4px; padding-block: 5px 6px }'
  const box = await see(page, spaced, 'logical-spacing')
  expect(box.margin).toEqual([3, 2, 4, 1])
  expect([box.padding[0], box.padding[2]]).toEqual([5, 6])
})

test('logical sides: one rule fits an Arabic and an English notice', async ({ page }) => {
  await see(page, startOf('two-languages'), 'two-languages')
  const sides = await bench(page)
    .locator('.note')
    .evaluateAll((notes) =>
      notes.map((note) => {
        const { direction, paddingLeft, paddingRight } = getComputedStyle(note)
        return [direction, paddingLeft, paddingRight]
      }),
    )
  // The direction comes from dir="rtl" in the HTML.
  expect(sides).toEqual([
    ['rtl', '8px', '24px'],
    ['ltr', '24px', '8px'],
  ])
})

// ---------------------------------------------------------------- two that not every browser has

const has = (page: Page, property: string) =>
  page.evaluate((name) => CSS.supports(name, 'initial'), property)

test('margin-trim: the outer margins go, the inner one stays', async ({ page }) => {
  const spaces = async (css: string) => {
    const { items, content } = await see(page, css, 'margin-trim')
    const [heading, text] = [items[0]!, items[1]!]
    return [
      heading.y - content.y,
      text.y - heading.y - heading.height,
      content.y + content.height - text.y - text.height,
    ].map(Math.round)
  }
  const start = startOf('margin-trim')
  expect(await spaces(start)).toEqual([16, 8, 16])
  expect(await spaces(shownIn(marginTrim)('Relying on it in every browser'))).toEqual([0, 8, 0])
  const trimmed = await spaces(start.replace('none', 'block'))
  expect(trimmed).toEqual((await has(page, 'margin-trim')) ? [0, 8, 0] : [16, 8, 16])
})

test('interpolate-size: it lets a transition reach auto, and is inherited', async ({ page }) => {
  const start = startOf('interpolate-size')
  /** The height a moment after it was set to auto, as a share of the way there. */
  const opening = async (css: string, to = 'auto') => {
    // A new page each time, or the answer would still be closing.
    await show(page, {})
    const { rect: folded } = await see(page, css, 'interpolate-size')
    await see(page, css.replace('height: 24px', `height: ${to}`), 'interpolate-size')
    return bench(page)
      .locator('.answer')
      .evaluate(async (answer, from) => {
        const [moving] = answer.getAnimations()
        if (!moving) return 'jumps'
        moving.pause()
        moving.currentTime = 200
        const half = answer.getBoundingClientRect().height
        moving.finish()
        const whole = answer.getBoundingClientRect().height
        return half > from && half < whole ? 'moves' : 'jumps'
      }, folded.height)
  }
  const supported = await has(page, 'interpolate-size')
  for (const to of ['auto', 'min-content', 'max-content', 'fit-content'])
    expect(await opening(start, to), to).toBe(supported ? 'moves' : 'jumps')
  expect(await opening(start.replace('allow-keywords', 'numeric-only'))).toBe('jumps')
  expect(await opening(shownIn(interpolateSize)('Expecting it to move by itself'))).toBe('jumps')
  await see(
    page,
    `${startOf('interpolate-size')} :root { interpolate-size: allow-keywords }`,
    'interpolate-size',
  )
  if (supported) expect(await read(page, 'h2', 'interpolate-size')).toBe('allow-keywords')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await opening(start)).toBe('jumps')
})

// ---------------------------------------------------------------- how to read a rule

test('reading a rule: mistakes, repeats, units and comments do what the page says', async ({
  page,
}) => {
  const [html, target] = ['<p class="note">Closed on Mondays</p>', '.note']
  const padding = async (css: string) => {
    await show(page, { html, target, css: `.note { ${css} }` })
    return [
      await read(page, target, 'padding-top'),
      await read(page, target, 'border-top-left-radius'),
    ]
  }
  expect(await padding('padding: 16px; border-radius: 8px;')).toEqual(['16px', '8px'])
  // Without the semicolon both lines are lost, and the rest still works.
  expect(await padding('padding: 16px\n border-radius: 8px;')).toEqual(['0px', '0px'])
  expect(await padding('pading: 16px; border-radius: 8px;')).toEqual(['0px', '8px'])
  expect(await padding('padding: 16px; padding: 4px; padding: big;')).toEqual(['4px', '0px'])
  expect(await padding('padding: 16;')).toEqual(['0px', '0px'])
  expect(await padding('padding: 16px; padding: 0;')).toEqual(['0px', '0px'])
  expect(await padding('/* padding: 16px; */ border-radius: 8px')).toEqual(['0px', '8px'])
})
