import { rule } from './css'
import type { Lesson } from './schema'

/** Each row of the map on a line of its own, as you would write it. */
const map = (...rows: string[]) => rows.map((row) => `\n    "${row}"`).join('')
const page = (areas: string, more = '', other = '') =>
  rule(
    '.page',
    `display: grid; grid-template-columns: 1fr 2fr; grid-template-areas:${areas}; gap: 8px${more}`,
  ) + other
const NORMAL = map('header header', 'menu content', 'footer footer')

export const namedAreas: Lesson = {
  module: 'grid',
  slug: 'named-areas',
  title: 'Named areas',
  code: false,
  tier: 'full',
  facts: ['property:grid-template-areas', 'property:grid-area'],
  summary:
    'grid-template-areas draws the layout with names. grid-area says which of the names an item belongs to.',
  why: 'Every line in quotes is a row, and every word in it is a cell. The same word in several cells makes one area. Each item has grid-area with the name of its place. To change the layout you change only the map, and every item follows. The order of the HTML does not matter for the picture, but screen readers and the Tab key still follow it.',
  predict: {
    text: 'The menu is beside the content. In the new map it is beside all three rows, from top to bottom. What happens to the number of rows?',
    css: page(map('menu header', 'menu content', 'menu footer')),
    what: 'rows',
    why: 'The map still has three lines, so there are three rows. The menu covers all of them, because its name is in each line.',
  },
  visual:
    'Turn on X-Ray and choose Grid. The name of each area stands in it. The page and the text in quotes have the same shape.',
  examples: [
    {
      experiment: 'grid-area',
      note: 'A dashboard has a wide place for a chart. The chart only has to name it.',
    },
    {
      experiment: 'page-template',
      note: 'The map together with the sizes of the rows and columns.',
    },
  ],
  related: [
    { id: 'property:grid-template-columns', note: 'Sets the widths. The map only has names.' },
    { id: 'property:grid-template', note: 'Sets the map and the sizes in one declaration.' },
    {
      id: 'lesson:grid/named-lines',
      note: 'Every area also names its lines, such as menu-start and menu-end.',
    },
    { id: 'at-rule:media', note: 'Can give narrow screens another map.' },
  ],
  mistakes: [
    {
      title: 'An area that is not a rectangle',
      text: 'The content has an L shape here. The browser accepts only rectangles and ignores the whole map, not just this area. The items then find no area with their name.',
      css: page(map('header header', 'menu content', 'content content')),
    },
    {
      title: 'Leaving an area out of the map',
      text: 'The menu still asks for its area, but the map has none. The browser adds a row and a column after the template and puts the menu there. To hide it, use display: none.',
      css: page(map('header header', 'content content', 'footer footer')),
    },
    {
      title: 'Rows of different lengths',
      text: 'The first line has one name and the others have two. The browser cannot build a grid from that and ignores the map. Repeat the name to cover two cells.',
      css: page(map('header', 'menu content', 'footer footer')),
    },
  ],
  comparison: {
    text: 'The HTML is the same in both. Only the map is different, and the widths change places with it. The menu still comes before the content for the keyboard and for screen readers.',
    a: page(NORMAL),
    b: page(map('header header', 'content menu', 'footer footer')).replace('1fr 2fr', '2fr 1fr'),
  },
  advanced: [
    {
      title: 'Leaving a cell empty',
      text: 'A dot stands for a cell without a name. Here nothing is below the menu.',
      css: page(map('header header', 'menu content', '. footer')),
    },
    {
      title: 'Another map for narrow screens',
      text: 'The first map has one column. From a width of 500px a second one puts the menu beside the content. Turn on Set width and move past 500px.',
      css: `${rule('.page', `display: grid; grid-template-areas:${map('header', 'content', 'menu', 'footer')}; gap: 8px`)}

@media (min-width: 500px) {
  .page {
    grid-template-columns: 1fr 2fr;
    grid-template-areas:
      "header header"
      "menu content"
      "footer footer";
  }
}`,
    },
    {
      title: 'Using the lines of an area',
      text: 'The footer starts where the content starts and ends where the header ends. The browser has named these lines after the areas.',
      css: page(NORMAL, '', `\n\n${rule('footer', 'grid-column: content-start / header-end')}`),
    },
  ],
  practice: {
    task: 'The menu should run beside the header, the content and the footer, from top to bottom. The menu is the second item in the HTML.',
    css: page(NORMAL),
    goals: [
      { what: 'columns', is: 'exactly', value: 2 },
      { what: 'rows', is: 'exactly', value: 3 },
      { what: 'second-item-rows', is: 'exactly', value: 3 },
    ],
    hint: 'In which cells of the map must the word menu be, so that they form one tall rectangle?',
  },
  remember: [
    'A line in quotes is a row. A word is a cell.',
    'Every area is a rectangle, and every row has the same number of cells.',
    'The map changes what people see, not the order of the HTML.',
  ],
  experiment: 'grid-template-areas',
  keywords: [
    'areas',
    'template',
    'layout map',
    'page layout',
    'header sidebar footer',
    'holy grail',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
