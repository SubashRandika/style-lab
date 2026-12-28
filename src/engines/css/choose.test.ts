import { expect, test } from 'vitest'
import type { AppliedRule, Measurement } from '../preview/messages'
import { changeable, chooseRule } from './choose'

const css = '.card {} .card .price {} .price {} .price:hover {} p {} @media print { .big {} }'
const rule = (selector: string, rest: Partial<AppliedRule> = {}): AppliedRule => ({
  selector,
  within: '',
  count: 1,
  own: true,
  ...rest,
})
const element = (path: string, tag: string, className = '') => ({ path, tag, className, text: '' })
const on = (path: string, rules: AppliedRule[]) =>
  ({
    target: { path },
    rules,
    elements: [
      element('0', 'article', 'card'),
      element('0.0', 'p', 'price big'),
      element('0.0.0', 'b'),
      element('1', 'hr'),
    ],
  }) as unknown as Measurement

test('only rules in the code that always apply can be changed, each one once', () => {
  const rules = [
    rule('body', { own: false }),
    rule('p'),
    rule('.price'),
    rule('.price'),
    rule('.price:hover'),
    rule('.big', { within: '@media print' }),
  ]
  expect(changeable(rules, css)).toEqual(['p', '.price'])
})

test('the rule for the first class wins, unless another one was asked for', () => {
  const measured = on('0.0', [rule('p'), rule('.price'), rule('.card .price')])
  expect(chooseRule(measured, css)).toBe('.price')
  expect(chooseRule(measured, css, 'p')).toBe('p')
  expect(chooseRule(measured, css, '.gone')).toBe('.price')
  expect(chooseRule(on('0.0', [rule('p'), rule('.card .price')]), css)).toBe('.card .price')
})

test('an element without a rule gets a selector that finds it', () => {
  expect(chooseRule(on('0.0', []), css)).toBe('.price')
  expect(chooseRule(on('0.0.0', []), css)).toBe('.price b')
  expect(chooseRule(on('1', []), css)).toBe('hr')
})
