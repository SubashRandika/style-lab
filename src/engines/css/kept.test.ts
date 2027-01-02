import { expect, test } from 'vitest'
import { compareKept } from './kept'

// jsdom cannot judge CSS, so here "nope" is the only wrong value, property and selector.
const accepts = (property: string, value: string) => property !== 'nope' && !/nope|:|\n/.test(value)
const knows = (selector: string) => !selector.includes('nope')
const read = (css: string, kept: [string, string][][]) => compareKept(css, kept, accepts, knows)

test('every line has what the browser kept of it, or the reason why it is not there', () => {
  const css = `.a {
  color: #FFF;
  nope: 1px;
  width: nope;
  height: 1px;
  height: 2px;
  // a note
  gap: 3px;
  margin: 4px
  padding: 5px;
  inset: 6px !important;
}`
  const kept: [string, string][] = [
    ['color', 'rgb(255, 255, 255)'],
    ['height', '2px'],
  ]
  expect(read(css, [kept])).toEqual([
    {
      selector: '.a',
      lines: [
        { text: 'color: #FFF', kept: 'color: rgb(255, 255, 255)' },
        { text: 'nope: 1px', why: 'property' },
        { text: 'width: nope', why: 'value' },
        { text: 'height: 1px', why: 'replaced' },
        { text: 'height: 2px', kept: 'height: 2px' },
        { text: '// a note gap: 3px', why: 'unread' },
        { text: 'margin: 4px padding: 5px', why: 'semicolon' },
        { text: 'inset: 6px !important', kept: '' },
      ],
    },
  ])
})

test('a valid line stays when the one after it is wrong', () => {
  expect(read('.a { width: 1px; width: nope }', [[['width', '1px']]])?.[0]!.lines).toEqual([
    { text: 'width: 1px', kept: 'width: 1px' },
    { text: 'width: nope', why: 'value' },
  ])
})

test('a wrong selector takes its rule with it, and the rules after it keep their own values', () => {
  const css = '.a {} .b, nope { gap: 1px } @media print { .c { gap: 2px } } .d { gap: 3px }'
  expect(read(css, [[], [['gap', '3px']]])).toEqual([
    { selector: '.a', lines: [] },
    { selector: '.b, nope', lines: undefined },
    { selector: '.d', lines: [{ text: 'gap: 3px', kept: 'gap: 3px' }] },
  ])
})

test('nothing is claimed when the two do not match', () => {
  expect(read('.a { gap: 1px }', [])).toBeUndefined()
  expect(read('.a { gap: 1px', [[['gap', '1px']]])).toBeUndefined()
})
