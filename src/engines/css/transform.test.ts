import { describe, expect, it } from 'vitest'
import { readTransform, writeTransform } from './transform'

describe('readTransform', () => {
  it('splits it into functions with their values', () => {
    expect(readTransform('translate(10px, 50%) rotate(-45deg) scale(1.2)')).toEqual([
      { name: 'translate', values: ['10px', '50%'] },
      { name: 'rotate', values: ['-45deg'] },
      { name: 'scale', values: ['1.2'] },
    ])
    expect(readTransform('none')).toEqual([])
    expect(readTransform('translateX(calc(10px + 2%))')).toEqual([
      { name: 'translateX', values: ['calc(10px + 2%)'] },
    ])
  })
  it('knows nothing about what is not a list of functions', () => {
    for (const value of ['inherit', 'var(--x)', 'rotate(1deg) none', 'rotate(1deg'])
      expect(readTransform(value)).toBeUndefined()
  })
})

it('writeTransform gives back what was read, and none for an empty list', () => {
  for (const value of ['none', 'perspective(400px) rotateY(30deg) translate(10px, 50%)'])
    expect(writeTransform(readTransform(value)!)).toBe(value)
})
