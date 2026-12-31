import type { PropertyInfo } from './schema'

// Only the Motion Studio offers these so far. The other studios follow with the lessons about them.

const notInline: PropertyInfo['requires'] = [
  {
    id: 'transform-inline',
    kind: 'context',
    when: { type: 'computed', property: 'display', is: 'one-of', values: ['inline', 'contents'] },
    explain:
      'It does nothing on an inline element, because that is a part of a line and not a box.',
    fix: { property: 'display', value: 'inline-block' },
  },
]
const transform = (property: string): PropertyInfo => ({
  property,
  control: { type: 'transform' },
  requires: notInline,
})
const place = (property: string, what: string): PropertyInfo => ({
  property,
  control: {
    type: 'choice',
    options: [
      { value: 'center', note: `${what} the middle. This is what a browser starts with.` },
      { value: 'top', note: `${what} the middle of the upper edge.` },
      { value: 'right', note: `${what} the middle of the right edge.` },
      { value: 'bottom', note: `${what} the middle of the lower edge.` },
      { value: 'left', note: `${what} the middle of the left edge.` },
      { value: 'top left', note: `${what} the upper left corner.` },
      { value: 'bottom right', note: `${what} the lower right corner.` },
    ].map((option) => ({ ...option, recommended: true })),
  },
  requires: notInline,
})

export const transforms: PropertyInfo[] = [
  transform('translate'),
  transform('rotate'),
  transform('scale'),
  transform('transform'),
  place('transform-origin', 'It turns and grows around'),
  {
    property: 'perspective',
    control: {
      type: 'length',
      units: [{ unit: 'px', min: 100, max: 2000, step: 10, start: 800 }],
      keywords: ['none'],
    },
    requires: notInline,
  },
  place('perspective-origin', 'What is inside is seen from in front of'),
  {
    property: 'transform-style',
    control: {
      type: 'choice',
      options: [
        {
          value: 'flat',
          note: 'What is inside is pressed flat onto this box.',
          recommended: true,
        },
        {
          value: 'preserve-3d',
          note: 'What is inside keeps its own place in space.',
          recommended: true,
        },
      ],
    },
    requires: notInline,
  },
  {
    property: 'backface-visibility',
    control: {
      type: 'choice',
      options: [
        {
          value: 'visible',
          note: 'From behind you see its content in mirror writing.',
          recommended: true,
        },
        { value: 'hidden', note: 'It cannot be seen from behind.', recommended: true },
      ],
    },
    requires: notInline,
  },
]
