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
  values: [
    {
      value: 'flex-start',
      note: 'All the free space goes after the last item.',
      recommended: true,
    },
    {
      value: 'center',
      note: 'Half goes before the first item, half after the last.',
      recommended: true,
    },
    {
      value: 'space-between',
      note: 'Shared equally between items. The outer edges get none.',
      recommended: true,
    },
    { value: 'flex-end', note: 'All the free space goes before the first item.' },
    {
      value: 'space-around',
      note: 'Each item gets an equal share on both sides, so an outer edge gets half as much.',
    },
    { value: 'space-evenly', note: 'Equal shares everywhere, including the outer edges.' },
  ],
  requires: [
    {
      id: 'needs-container',
      kind: 'context',
      when: {
        type: 'computed',
        property: 'display',
        is: 'none-of',
        values: ['flex', 'inline-flex', 'grid', 'inline-grid'],
      },
      explain: 'It only affects a flex, grid or multi-column container, not an ordinary block.',
      fix: { property: 'display', value: 'flex' },
      limits: 'Multi-column containers also count, but this check does not look for them.',
    },
    {
      id: 'needs-free-space',
      kind: 'context',
      when: { type: 'measured', what: 'free-space', atMost: 0 },
      explain: 'There must be free space left. If the items fill the container, nothing moves.',
    },
  ],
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
  mistake:
    'Using it to centre something vertically in a row. In a row the main axis runs sideways, so align-items is the property you need.',
  scene: 'site-nav',
  keywords: ['flex', 'align', 'centre', 'spacing', 'main axis'],
  done: ['lesson'],
}
