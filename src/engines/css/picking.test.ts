import { expect, test } from 'vitest'
import { pickedWith, writeSelector } from './picking'
import { strengths } from './strength'

const css = `.card {
  padding: 16px;
}

/* the one that matters */
.card p {
  color: red;
}`

test('the last rule is found, also inside another one', () => {
  expect(pickedWith(css)).toEqual(['.card p'])
  expect(pickedWith('.card { color: red; & > p { color: blue } }')).toEqual(['.card', '& > p'])
  expect(pickedWith('p { color: red } @media print { a { color: blue } }')).toEqual(['p'])
  expect(pickedWith('')).toBeUndefined()
  expect(pickedWith('p { color: red')).toBeUndefined()
})

test('only the selector changes', () => {
  expect(writeSelector(css, '.card > p')).toBe(css.replace('.card p', '.card > p'))
  expect(writeSelector('.a { &:hover{ color: red } }', '& p')).toBe('.a { & p { color: red } }')
  expect(writeSelector('p { color: red', 'a')).toBeUndefined()
})

test('each selector of a list has its own strength, and a nested one that of its parent', () => {
  const of = (...chain: string[]) => strengths(chain).map((one) => one.specificity)
  expect(strengths(['#a p, .b'])).toEqual([
    { selector: '#a p', specificity: [1, 0, 1] },
    { selector: '.b', specificity: [0, 1, 0] },
  ])
  expect(of('.card', '& > p')).toEqual([[0, 1, 1]])
  expect(of('.card', 'p')).toEqual([[0, 1, 1]])
  // The strongest selector of the parent counts, whichever one applies.
  expect(of('.card, #main', '& p, a')).toEqual([
    [1, 0, 1],
    [1, 0, 1],
  ])
})
