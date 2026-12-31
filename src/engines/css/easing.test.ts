import { describe, expect, it } from 'vitest'
import { readEasing, writeEasing } from './easing'

describe('readEasing', () => {
  it('reads each kind', () => {
    expect(readEasing('ease-out')).toEqual({ kind: 'cubic', points: [0, 0, 0.58, 1] })
    expect(readEasing('cubic-bezier(.3, -0.5, 1, 1.5)')).toEqual({
      kind: 'cubic',
      points: [0.3, -0.5, 1, 1.5],
    })
    expect(readEasing('steps(4, jump-none)')).toEqual({
      kind: 'steps',
      count: 4,
      position: 'jump-none',
    })
    expect(readEasing('step-start')).toEqual({ kind: 'steps', count: 1, position: 'jump-start' })
    expect(readEasing('steps(3)')).toEqual({ kind: 'steps', count: 3, position: 'jump-end' })
    expect(readEasing('steps(3, end)')).toEqual({ kind: 'steps', count: 3, position: 'jump-end' })
    expect(readEasing('linear(0, 0.5 25% 75%, 1)')).toEqual({
      kind: 'linear',
      stops: [
        { value: 0, at: 0 },
        { value: 0.5, at: 25 },
        { value: 0.5, at: 75 },
        { value: 1, at: 100 },
      ],
    })
  })
  it('gives stops without a place an even share', () => {
    expect(readEasing('linear(0, 0.2, 0.4 60%, 1)')).toMatchObject({
      stops: [{ at: 0 }, { at: 30 }, { at: 60 }, { at: 100 }],
    })
  })
  it('knows nothing about what it cannot change, such as a variable', () => {
    for (const value of ['var(--ease)', 'cubic-bezier(0, 0)', 'linear(1)', 'steps(0)', 'spring()'])
      expect(readEasing(value)).toBeUndefined()
  })
})

describe('writeEasing', () => {
  it('uses the name of a curve that has one', () => {
    expect(writeEasing({ kind: 'cubic', points: [0.42, 0, 1, 1] })).toBe('ease-in')
    expect(writeEasing({ kind: 'cubic', points: [0, 0, 1, 1] })).toBe('linear')
  })
  it('keeps the times of a curve between 0 and 1, as the browser asks for', () => {
    expect(writeEasing({ kind: 'cubic', points: [-1, -1, 2, 2] })).toBe('cubic-bezier(0, -1, 1, 2)')
  })
  it('gives back what it read', () => {
    for (const value of [
      'ease',
      'cubic-bezier(0.34, 1.56, 0.64, 1)',
      'steps(4, jump-none)',
      'steps(6)',
      'linear(0 0%, 1.1 60%, 1 100%)',
    ])
      expect(writeEasing(readEasing(value)!)).toBe(value)
  })
  it('never writes fewer than two steps with jump-none, which the browser would refuse', () => {
    expect(writeEasing({ kind: 'steps', count: 1, position: 'jump-none' })).toBe(
      'steps(2, jump-none)',
    )
  })
})
