import { describe, expect, it } from 'vitest'
import {
  addAnimation,
  addTransition,
  isReachable,
  placeOf,
  readMove,
  readTime,
  removeMove,
  writeMove,
} from './moves'

const yes = () => true
const css = `.menu {
  opacity: 0;
  transition-property: opacity, scale;
  transition-duration: 150ms;
}

.open .menu {
  opacity: 1;
  transition-duration: 200ms, 300ms;
}`
const scale = {
  kind: 'transition' as const,
  name: 'scale',
  rules: ['.menu', '.open .menu'],
  lists: [
    ['transition-property', 'opacity, scale'],
    ['transition-duration', '0.2s, 0.3s'],
    ['transition-delay', '0s'],
    ['transition-timing-function', 'ease'],
  ] as [string, string][],
}

describe('one entry of the lists', () => {
  it('cannot be reached inside another rule', () => {
    expect(isReachable(css, scale)).toBe(true)
    expect(isReachable('.menu { transition: scale 1s; }', scale)).toBe(true)
    expect(isReachable(`@supports (color: red) { ${css} }`, scale)).toBe(false)
  })
  it('is found by its name, by all, and by the shorthand of its property', () => {
    expect(placeOf(scale)).toEqual({ index: 1, count: 2 })
    const listed = (names: string, name = 'scale') =>
      placeOf({ ...scale, name, lists: [['transition-property', names]] })
    expect(listed('opacity, all')).toEqual({ index: 1, count: 2 })
    expect(listed('border, opacity', 'border-top-color')).toEqual({ index: 0, count: 2 })
    expect(listed('inset', 'top')).toBeUndefined()
  })
  it('is read from the rule that counts, and otherwise from the browser', () => {
    expect(readMove(css, scale, 'transition-duration')).toBe('300ms')
    expect(readMove(css, scale, 'transition-delay')).toBe('0s')
  })
  it('is changed where the browser takes it from', () => {
    expect(writeMove(css, scale, 'transition-duration', '1s', yes)).toBe(
      css.replace('200ms, 300ms', '200ms, 1s'),
    )
  })
  it('gets a list of its own beside the names when there is none', () => {
    expect(writeMove(css, scale, 'transition-delay', '50ms', yes)).toContain(
      'transition-duration: 150ms;\n  transition-delay: 0s, 50ms;',
    )
  })
  it('is written after a shorthand, which stays', () => {
    const short = '.a {\n  animation: spin 1s infinite;\n}'
    const spin = {
      kind: 'animation' as const,
      name: 'spin',
      rules: ['.a'],
      lists: [
        ['animation-name', 'spin'],
        ['animation-duration', '1s'],
      ] as [string, string][],
    }
    expect(writeMove(short, spin, 'animation-duration', '2s', yes)).toBe(
      '.a {\n  animation: spin 1s infinite;\n  animation-duration: 2s;\n}',
    )
  })
  it('is changed in a rule with :hover', () => {
    const hover = '.a:hover { transition-property: scale; transition-duration: 1s; }'
    const move = { ...scale, rules: ['.a:is(:hover, [data-stylelab-hover])'] }
    move.lists = [['transition-property', 'scale']]
    expect(writeMove(hover, move, 'transition-duration', '2s', yes)).toBe(hover.replace('1s', '2s'))
  })
  it('cannot be changed in a rule that is not in the code', () => {
    expect(
      writeMove(css, { ...scale, rules: ['.gone'] }, 'transition-delay', '1s', yes),
    ).toBeUndefined()
  })
})

describe('adding and removing', () => {
  it('takes one out of all its lists, and keeps what the others share', () => {
    expect(removeMove(css, scale, yes)).toBe(
      css.replace('opacity, scale', 'opacity').replace('200ms, 300ms', '200ms'),
    )
  })
  it('takes the declarations out with the last one', () => {
    const one = '.a {\n  top: 0;\n  transition-property: scale;\n  transition-duration: 1s;\n}'
    const move = { ...scale, rules: ['.a'], lists: scale.lists.map(([name]) => [name, '1s']) }
    move.lists[0] = ['transition-property', 'scale']
    expect(removeMove(one, move as typeof scale, yes)).toBe('.a {\n  top: 0;\n}')
  })
  it('adds a transition with a time, or to those that are there', () => {
    expect(addTransition('.a {\n  top: 0;\n}', '.a', 'opacity', '', yes)).toBe(
      '.a {\n  top: 0;\n  transition-property: opacity;\n  transition-duration: 200ms;\n}',
    )
    expect(addTransition(css, '.menu', 'rotate', 'opacity, scale', yes)).toBe(
      css.replace('opacity, scale', 'opacity, scale, rotate'),
    )
  })
  it('adds an animation with steps of its own', () => {
    const next = addAnimation('.a {\n  top: 0;\n}', '.a', '', yes)!
    expect(next).toContain(
      '  animation-name: appear;\n  animation-duration: 600ms;\n  animation-fill-mode: both;\n}',
    )
    expect(next).toContain('@keyframes appear {')
  })
})

it('reads a time in both units', () => {
  expect(['0.16s', '160ms', '-1s', '0s', 'var(--x)', undefined].map(readTime)).toEqual([
    160,
    160,
    -1000,
    0,
    undefined,
    undefined,
  ])
})
