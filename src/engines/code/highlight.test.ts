import { expect, test } from 'vitest'
import { highlight } from './highlight'

const joined = (source: string, language: 'css' | 'html') =>
  highlight(source, language)
    .map(({ text }) => text)
    .join('')

/** Everything except spaces, as "kind:text". */
const kinds = (source: string, language: 'css' | 'html' = 'css') =>
  highlight(source, language)
    .filter(({ text }) => text.trim())
    .map(({ kind, text }) => `${kind}:${text}`)

test.each(['', '<', '<a', '<a href=', '<a href="', '<!--', '</', 'a < b', '<<a', '<a <b>', "it's"])(
  'unfinished HTML keeps its text: %s',
  (source) => expect(joined(source, 'html')).toBe(source),
)

test.each(['', '}', '}}{', '/*', '"', '\\', '.a{b', '.a { b: "c\n }', '@', '-', '.é { --ü: 1 }'])(
  'unfinished CSS keeps its text: %s',
  (source) => expect(joined(source, 'css')).toBe(source),
)

test('CSS: selectors, properties, values, strings and comments differ', () => {
  expect(kinds('.menu > a:hover { gap: 1.5rem auto; /* why */ content: "a; b" }')).toEqual([
    'name:.',
    'name:menu',
    'mark:>',
    'name:a',
    'name::',
    'name:hover',
    'mark:{',
    'property:gap',
    'mark::',
    'value:1.5rem',
    'value:auto',
    'mark:;',
    'comment:/* why */',
    'property:content',
    'mark::',
    'string:"a; b"',
    'mark:}',
  ])
})

test('CSS: a nested rule is told from a declaration, and custom properties are properties', () => {
  const tokens = kinds('@media (width < 48rem) { a { a:hover { --x: #fff } color: var(--x) } }')
  expect(tokens).toContain('name:@media')
  expect(tokens.filter((one) => one === 'name:hover')).toHaveLength(1)
  expect(tokens.filter((one) => one === 'property:--x')).toHaveLength(2)
  expect(tokens).toContain('value:#fff')
  expect(tokens).toContain('property:color')
})

test('HTML: tags, attributes, their values, text and comments differ', () => {
  expect(kinds(`<a class="b" id=c hidden>it's > d</a><!-- e --><br />`, 'html')).toEqual([
    'mark:<',
    'name:a',
    'property:class',
    'mark:=',
    'string:"b"',
    'property:id',
    'mark:=',
    'string:c',
    'property:hidden',
    'mark:>',
    "plain:it's > d",
    'mark:</',
    'name:a',
    'mark:>',
    'comment:<!-- e -->',
    'mark:<',
    'name:br',
    'mark:/>',
  ])
})
