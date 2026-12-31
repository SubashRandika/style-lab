import { describe, expect, it } from 'vitest'
import { addKeyframes, addStep, keyframesOf, moveStep, removeStep, stepRule } from './keyframes'
import { readValue, removeValue, writeValue } from './source'

const yes = () => true
const css = `.box {
  animation-name: pop;
}

@keyframes pop {
  /* starts small */
  from {
    opacity: 0;
    scale: 0.8;
  }
  60%, 80% { scale: 1.1 }
  to {
    opacity: 1;
  }
}

.other { opacity: 0.5; }`

describe('keyframesOf', () => {
  it('finds every step with its places, as percentages', () => {
    const [pop] = keyframesOf(css)
    expect(pop!.name).toBe('pop')
    expect(pop!.steps.map(({ at }) => at)).toEqual([[0], [60, 80], [100]])
    expect(pop!.steps[0]!.declarations.map(({ property }) => property)).toEqual([
      'opacity',
      'scale',
    ])
  })
  it('finds them inside other at-rules, with a prefix and with a quoted name', () => {
    const all = keyframesOf(
      `@supports (scale: 1) { @keyframes "a b" { to { scale: 2 } } } @-webkit-keyframes old { to { top: 0 } }`,
    )
    expect(all.map(({ name }) => name)).toEqual(['a b', 'old'])
  })
  it('leaves out a step that the browser cannot read', () => {
    const [one] = keyframesOf(
      '@keyframes x { from { top: 0 } 120% { top: 1px } half { top: 2px } }',
    )
    expect(one!.steps.map(({ at }) => at)).toEqual([[0]])
  })
})

describe('values in a step', () => {
  it('are read, changed, added and removed like those of any rule', () => {
    const rule = stepRule('pop', '60%, 80%')
    expect(readValue(css, rule, 'scale', yes)).toBe('1.1')
    expect(writeValue(css, rule, 'scale', '1.4', yes)).toBe(css.replace('1.1', '1.4'))
    expect(writeValue(css, rule, 'opacity', '1', yes)).toContain(
      '60%, 80% { scale: 1.1; opacity: 1; }',
    )
    expect(removeValue(css, stepRule('pop', 'from'), 'scale')).toBe(
      css.replace('\n    scale: 0.8;', ''),
    )
  })
  it('are written as deep as the step', () => {
    const empty = '@keyframes a {\n  from {\n  }\n}'
    expect(writeValue(empty, stepRule('a', 'from'), 'opacity', '0', yes)).toBe(
      '@keyframes a {\n  from {\n    opacity: 0;\n  }\n}',
    )
  })
  it('never go into a rule outside the keyframes, and never make a new one', () => {
    expect(readValue('from { top: 0 }', stepRule('a', 'from'), 'top', yes)).toBeUndefined()
    expect(writeValue(css, stepRule('gone', 'from'), 'top', '0', yes)).toBeUndefined()
  })
})

describe('moveStep', () => {
  it('changes one place and nothing else', () => {
    expect(moveStep(css, 'pop', 1, 0, 50)).toBe(css.replace('60%, 80%', '50%, 80%'))
    expect(moveStep(css, 'pop', 0, 0, 12.5)).toBe(css.replace('from', '12.5%'))
  })
  it('does not go where another step is, or outside 0 to 100', () => {
    expect(moveStep(css, 'pop', 1, 0, 80)).toBeUndefined()
    expect(moveStep(css, 'pop', 1, 0, 101)).toBeUndefined()
  })
})

describe('addStep', () => {
  it('puts a copy of the step before it in the order of time', () => {
    const next = addStep(css, 'pop', 30)!
    expect(keyframesOf(next)[0]!.steps.map(({ at }) => at)).toEqual([[0], [30], [60, 80], [100]])
    expect(next).toContain('  30% {\n    opacity: 0;\n    scale: 0.8;\n  }\n')
    expect(next.replace('  30% {\n    opacity: 0;\n    scale: 0.8;\n  }\n', '')).toBe(css)
  })
  it('works after the last step and in an empty block', () => {
    expect(addStep('@keyframes a { from { top: 0 } }', 'a', 50)).toBe(
      '@keyframes a { from { top: 0 }\n  50% {\n    top: 0;\n  }\n}',
    )
    expect(keyframesOf(addStep('@keyframes a {}', 'a', 50)!)[0]!.steps[0]!.at).toEqual([50])
  })
  it('does nothing where a step already is', () => {
    expect(addStep(css, 'pop', 80)).toBeUndefined()
  })
})

describe('removeStep', () => {
  it('takes out one place of several, or the whole step', () => {
    expect(removeStep(css, 'pop', 1, 0)).toBe(css.replace('60%, 80%', '80%'))
    expect(removeStep(css, 'pop', 1, 1)).toBe(css.replace('60%, 80%', '60%'))
    expect(removeStep(css, 'pop', 1, 0) && removeStep(css, 'pop', 0, 0)).toBe(
      css.replace('\n  from {\n    opacity: 0;\n    scale: 0.8;\n  }', ''),
    )
  })
})

describe('addKeyframes', () => {
  it('adds a block with a name that nothing has', () => {
    const next = addKeyframes(css, 'pop')
    expect(next.name).toBe('pop-2')
    expect(keyframesOf(next.css).map(({ name }) => name)).toEqual(['pop', 'pop-2'])
  })
})

it('changes nothing while a bracket is open', () => {
  const open = css + '\n.x {'
  expect(moveStep(open, 'pop', 0, 0, 10)).toBeUndefined()
  expect(addStep(open, 'pop', 10)).toBeUndefined()
  expect(removeStep(open, 'pop', 0, 0)).toBeUndefined()
})
