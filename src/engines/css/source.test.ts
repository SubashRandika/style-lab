import { expect, test } from 'vitest'
import {
  declarationsFor,
  isComplete,
  isSingleValue,
  readValue,
  removeValue,
  restoreRules,
  rulesOf,
  splitValue,
  writeValue,
} from './source'

// jsdom cannot judge CSS, so here "nope" is the only invalid value.
const accepts = (_: string, value: string) => value !== 'nope'
const read = (css: string, property = 'gap') => readValue(css, '.a', property, accepts)
const write = (css: string, value = '9px', property = 'gap') =>
  writeValue(css, '.a', property, value, accepts)

test.each([
  ['.a { gap: 1px; }', '1px'],
  ['.a{gap:1px}', '1px'],
  ['.a { GAP : 1px }', '1px'],
  ['.a { gap: 1px; gap: 2px; }', '2px'],
  ['.a { gap: 1px; gap: nope; }', '1px'],
  ['.a { gap: nope; }', 'nope'],
  ['.a { gap: 1px !important; gap: 2px; }', '1px'],
  ['.a { gap: 1px } .a { gap: 3px }', '3px'],
  ['.a { /* gap: 5px; */ gap: /* why */ 1px /* because */; }', '1px'],
  ['.a { content: "} gap: 5px;"; gap: 1px }', '1px'],
  ['.a { background: url(data:a;b{c}); gap: 1px }', '1px'],
  ['.a { &:hover { gap: 5px } gap: 1px }', '1px'],
  ['.a { --x: { gap: 5px }; gap: 1px }', '1px'],
  ['.a { gap: calc(1px + (2px * 3)) }', 'calc(1px + (2px * 3))'],
  ['@media (width > 1px) { .a { gap: 5px } }', undefined],
  ['@import "x;.a{gap:5px}"; .a b { gap: 5px } .ab { gap: 5px }', undefined],
  ['', undefined],
])('reads %s', (css, value) => expect(read(css)).toBe(value))

test.each([
  ['.a { gap: 1px; }', '.a { gap: 9px; }'],
  ['.a{gap:1px}', '.a{gap:9px}'],
  ['.a { gap: 1px !important; }', '.a { gap: 9px !important; }'],
  ['.a { gap: 1px /* note */; }', '.a { gap: 9px; }'],
  ['/* .a { gap: 0 } */\n.a { gap: 1px; } /* end', undefined],
  ['.a {\n  color: red;\n}', '.a {\n  color: red;\n  gap: 9px;\n}'],
  ['.a {\n\tcolor: red\n}', '.a {\n\tcolor: red;\n\tgap: 9px;\n}'],
  ['.a { color: red }', '.a { color: red; gap: 9px; }'],
  ['.a {}', '.a {\n  gap: 9px;\n}'],
  ['.a {\n}', '.a {\n  gap: 9px;\n}'],
  ['.b { gap: 1px }', '.b { gap: 1px }\n\n.a {\n  gap: 9px;\n}\n'],
  ['', '.a {\n  gap: 9px;\n}\n'],
  [
    '.a {\n  color: red;\n  &:hover { gap: 1px }\n}',
    '.a {\n  color: red;\n  gap: 9px;\n  &:hover { gap: 1px }\n}',
  ],
  ['.a { gap: 1px; ', undefined],
  ['.a { content: "x; }', undefined],
])('writes into %j', (css, next) => {
  expect(write(css)).toBe(next)
  // Whatever was written must read back the same.
  if (next) expect(read(next)).toBe('9px')
})

test('a comment on its own survives a change beside it', () => {
  const css = '.a {\n  /* keep me */\n  gap: 1px;\n  color: red; /* and me */\n}\n\n.b { top: 0 }\n'
  expect(write(css)).toBe(css.replace('1px', '9px'))
  expect(write(css, 'blue', 'color')).toBe(css.replace('red', 'blue'))
})

test('a value that would break out of its declaration is refused', () => {
  for (const value of ['', ' ', '1px; color: red', '1px }', 'rgb(0 0 0', '"open', '1px /* open'])
    expect(isSingleValue(value), value).toBe(false)
  for (const value of ['1px', 'rgb(0 0 0 / 50%)', '"a;b}"', 'calc(1px + 2px)', 'var(--x, (1))'])
    expect(isSingleValue(value), value).toBe(true)
  expect(write('.a { gap: 1px }', '1px; color: red')).toBeUndefined()
})

test('unclosed text is noticed', () => {
  expect(isComplete('.a { gap: 1px } @media print { .b { top: 0 } }')).toBe(true)
  for (const css of ['.a {', '.a { gap: 1px }}', '.a { gap: (1px }', '/* x', '.a { b: "x\n" }'])
    expect(isComplete(css), css).toBe(false)
})

test('every declaration is found, with its importance', () => {
  expect(
    declarationsFor('.a { gap: 1px; color: red !IMPORTANT; --My-x: 1; junk }', '.a').map(
      ({ property, value, important }) => [property, value, important],
    ),
  ).toEqual([
    ['gap', '1px', false],
    ['color', 'red', true],
    ['--My-x', '1', false],
  ])
})

test('values split at spaces, but not inside functions', () => {
  expect(splitValue(' 1px  calc(2px + 3px) auto ')).toEqual(['1px', 'calc(2px + 3px)', 'auto'])
  expect(splitValue('')).toEqual([])
})

test('a declaration can be taken out again', () => {
  const css = '.a {\n  color: red;\n  gap: 1px;\n  top: 0;\n  gap: 2px\n}'
  expect(removeValue(css, '.a', 'gap')).toBe('.a {\n  color: red;\n  top: 0;\n}')
  expect(removeValue(css, '.a', 'left')).toBe(css)
  expect(removeValue('.a {', '.a', 'gap')).toBeUndefined()
})

test('rules are listed in order, and what is in @media stays inside it', () => {
  const css = '/* a */ .a { gap: 1px }\n@media (width > 1px) { .b { gap: 2px } }\n.c .d {}'
  expect(rulesOf(css).map(({ selector }) => selector)).toEqual([
    '.a',
    '@media (width > 1px)',
    '.c .d',
  ])
  expect(
    rulesOf(css)
      .map(({ start, end }) => css.slice(start, end))
      .at(-1),
  ).toBe('.c .d {}')
})

const original = '.a {\n  gap: 1px; /* why */\n}\n\n.b {\n  gap: 2px;\n}'
test.each([
  ['changed', '.a {\n  gap: 9px;\n  color: red;\n}\n\n.b {\n  gap: 7px;\n}'],
  ['repeated', '.a {\n  gap: 9px;\n}\n\n.b {\n  gap: 7px;\n}\n\n.a {\n  gap: 3px;\n}'],
])('a rule that was %s gets its own text back, and no other rule does', (_, css) => {
  expect(restoreRules(css, original, '.a')).toBe(original.replace('2px', '7px'))
})

test('a rule that was deleted comes back, one that was added goes', () => {
  expect(restoreRules('.b {\n  gap: 2px;\n}', original, '.a')).toBe(
    '.b {\n  gap: 2px;\n}\n\n.a {\n  gap: 1px; /* why */\n}',
  )
  expect(restoreRules(`${original}\n\n.c {\n  gap: 1px;\n}`, original, '.c')).toBe(original)
  expect(restoreRules('.a {', original, '.a')).toBeUndefined()
})
