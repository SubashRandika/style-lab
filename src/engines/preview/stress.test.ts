import { expect, test } from 'vitest'
import { stressCss, stressHtml, usual } from './stress'

const html = `<h2 class="title">Three words here</h2>
<ul class="list">
  <li class="card"><img class="photo" src="data:image/png;base64,AA" alt="A coat" width="80">One <b>two</b></li>
  <li class="card">Three</li>
  <li class="card">Four</li>
</ul><style>.a { color: red }</style>`
const page = (stress: Partial<typeof usual>) =>
  new DOMParser().parseFromString(stressHtml(html, { ...usual, ...stress }), 'text/html').body
const cards = (stress: Partial<typeof usual>) => page(stress).querySelectorAll('.card').length

test('without a wish the page is exactly what was written', () => {
  expect(stressHtml(html, usual)).toBe(html)
  expect(stressCss(usual)).toBe('')
})

test('text gets longer, shorter or another language, and code does not', () => {
  const words = (one: Element) => one.querySelector('.title')!.textContent!.split(' ').length
  expect(words(page({ text: 'long' }))).toBeGreaterThan(9)
  expect(words(page({ text: 'short' }))).toBe(1)
  expect(page({ text: 'long' }).querySelector('style')!.textContent).toBe('.a { color: red }')
  const arabic = page({ language: 'ar' }).querySelector('.title')!
  expect(arabic.textContent).toMatch(/^[\u0600-\u06ff ]+$/)
  expect(arabic.getAttribute('lang')).toBe('ar')
})

test('a list can have no entries, one or many', () => {
  expect(cards({ items: 'none' })).toBe(0)
  expect(cards({ items: 'one' })).toBe(1)
  expect(cards({ items: 'many' })).toBe(12)
  expect(page({ items: 'none' }).querySelector('.list')).not.toBeNull()
})

test('images can be missing or far too large', () => {
  const image = (images: 'missing' | 'large') => page({ images }).querySelector('img')!
  expect(image('missing').getAttribute('src')).toBe('data:,')
  expect(image('missing').alt).toBe('A coat')
  expect(image('large').getAttribute('src')).toContain('2400')
})

test('a style at the start of the page is kept', () => {
  expect(
    stressHtml('<style>.a { gap: 1px }</style><p>Two words</p>', { ...usual, text: 'short' }),
  ).toBe('<style>.a { gap: 1px }</style><p>Two</p>')
})

test('direction, writing mode and text size are CSS of the page around it', () => {
  expect(stressCss({ ...usual, direction: 'rtl' })).toContain('direction: rtl')
  expect(stressCss({ ...usual, writing: 'vertical-rl' })).toContain('writing-mode: vertical-rl')
  expect(stressCss({ ...usual, size: '200' })).toContain('font-size: 200%')
})
