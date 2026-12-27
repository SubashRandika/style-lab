import type { Lesson } from './schema'

export const justifyContent: Lesson = {
  module: 'flexbox',
  slug: 'justify-content',
  title: 'justify-content',
  code: true,
  tier: 'full',
  facts: ['property:justify-content'],
  summary:
    'Decides where the leftover space goes along the main axis. If nothing is left over, it has nothing to do.',
  why: 'The browser first gives every item its size and sets aside the gaps. Whatever remains is free space, and justify-content decides how to share it out.',
  related: [
    {
      id: 'property:gap',
      note: 'Is set aside first. It is added to whatever justify-content puts between items.',
    },
    {
      id: 'property:flex-direction',
      note: 'Turns the main axis. With column, justify-content works from top to bottom.',
    },
    {
      id: 'property:flex-grow',
      note: 'Lets items take the free space, which can leave none to share out.',
    },
    {
      id: 'property:margin',
      note: 'An auto margin takes the free space before justify-content sees it.',
    },
    {
      id: 'property:align-items',
      note: 'Works across the other axis: up and down in a row.',
    },
  ],
  mistakes: [
    {
      title: 'Using it to centre something vertically in a row',
      text: 'In a row the main axis runs sideways, so align-items is the property you need.',
    },
  ],
  experiment: 'justify-content',
  keywords: ['flex', 'align', 'centre', 'spacing', 'main axis'],
  done: ['lesson', 'controls', 'example', 'tests'],
}
