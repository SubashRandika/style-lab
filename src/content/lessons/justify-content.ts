import type { Lesson } from '.'

export const justifyContent: Lesson = {
  module: 'flexbox',
  slug: 'justify-content',
  title: 'justify-content',
  code: true,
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
  worksWith: [
    {
      name: 'gap',
      note: 'Is set aside first. It is added to whatever justify-content puts between items.',
    },
    {
      name: 'flex-direction',
      note: 'Turns the main axis. With column, justify-content works from top to bottom.',
    },
    {
      name: 'flex-grow',
      note: 'Lets items take the free space, which can leave none to share out.',
    },
    { name: 'margin', note: 'An auto margin takes the free space before justify-content sees it.' },
  ],
  facts: [
    { name: 'Initial value', value: 'normal' },
    { name: 'Applies to', value: 'Flex, grid and multi-column containers' },
    { name: 'Inherited', value: 'No' },
    {
      name: 'Syntax',
      value:
        'normal | <content-distribution> | <overflow-position>? [ <content-position> | left | right ]',
    },
  ],
  mistake:
    'Using it to centre something vertically in a row. In a row the main axis runs sideways, so align-items is the property you need.',
  css: '.site-nav {\n  display: flex;\n  gap: 8px;\n  justify-content: space-between;\n}',
  html: '<nav class="site-nav">\n  <a href="/">Northwind</a>\n  <a href="/jackets">Jackets</a>\n  <a href="/repairs">Repairs</a>\n  <a href="/bag">Bag</a>\n</nav>',
  keywords: ['flex', 'align', 'centre', 'center a div', 'spacing', 'main axis', 'not working'],
}
