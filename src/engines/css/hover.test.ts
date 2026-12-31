import { expect, test } from 'vitest'
import { holdHover, writtenHover } from './hover'

test('every :hover gets a second way to be true, and can be written back', () => {
  const css = '.a:hover .b, .c:not(:hover) { top: 0 } /* :hover */ .d::after { content: ":hover" }'
  const held = holdHover(css)
  expect(held).toBe(
    '.a:is(:hover, [data-stylelab-hover]) .b, .c:not(:is(:hover, [data-stylelab-hover])) { top: 0 } /* :hover */ .d::after { content: ":hover" }',
  )
  expect(writtenHover(held)).toBe(css)
})
