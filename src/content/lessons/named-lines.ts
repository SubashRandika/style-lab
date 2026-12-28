import { rule } from './css'
import type { Lesson } from './schema'

const photo = (declarations: string, more?: [selector: string, declarations: string]) =>
  [rule('.photo', declarations), ...(more ? [rule(...more)] : [])].join('\n\n')

export const namedLines: Lesson = {
  module: 'grid',
  slug: 'named-lines',
  title: 'Named lines',
  code: false,
  tier: 'full',
  facts: [],
  summary: 'Lines of a grid can have names, so an item can say where it goes in words.',
  why: 'A name stands in square brackets in the template, exactly where its line is: before the first column, between two columns or after the last. Items use it in place of a number. When two lines are called text-start and text-end, the single word text means “from the one to the other”. If you add a column later, numbers shift and names do not.',
  predict: {
    text: 'The picture is between the lines of the text. Now it gets grid-column: full, so it goes from full-start to full-end. What happens to its width?',
    css: photo('grid-column: full'),
    what: 'width',
    why: 'The lines called full are at the outer edges of the page. The picture now covers all three columns, margins included.',
  },
  visual:
    'Turn on X-Ray and choose Grid. The names are beside the numbers of the lines. “Styles of the page around it” in the code panel shows the template with the names in it.',
  examples: [
    {
      experiment: 'timetable',
      note: 'The rows are named after the hours, so nine / eleven can be read without counting.',
    },
  ],
  related: [
    { id: 'property:grid-template-columns', note: 'The names stand between the sizes.' },
    { id: 'property:grid-column', note: 'Uses the names. grid-row does the same for rows.' },
    {
      id: 'property:grid-template-areas',
      note: 'Names whole areas. The browser then names their lines itself.',
    },
  ],
  mistakes: [
    {
      title: 'Using a name that is not in the template',
      text: 'There is no line called wide. The browser reports no mistake. It puts the picture in a new column after the last line.',
      css: photo('grid-column: wide'),
    },
    {
      title: 'Naming only the start',
      text: 'The picture starts at the outer line, but nothing says where it ends. So it covers one column, and that is the margin of 40px.',
      css: photo('grid-column: full-start'),
    },
  ],
  comparison: {
    text: 'The same picture with two names. In A it is as wide as the text. In B it goes from edge to edge. The heading and the paragraphs stay where they are.',
    a: photo('grid-column: text'),
    b: photo('grid-column: full'),
  },
  advanced: [
    {
      title: 'The same name several times',
      text: 'Names in repeat() repeat as well. Here every one of the six columns starts at a line called col, and the picture goes from the second to the fifth.',
      css: photo('grid-column: col 2 / col 5', [
        '.story',
        'grid-template-columns: repeat(6, [col] 1fr); column-gap: 8px',
      ]).concat(`\n\n${rule('.story > :not(.photo)', 'grid-column: 1 / -1')}`),
    },
    {
      title: 'Two names for one line',
      text: 'One pair of brackets can hold several names. The line where the text ends is also where the side note starts, and the picture goes into that part.',
      css: photo('grid-column: note', [
        '.story',
        'grid-template-columns: [full-start text-start] 1fr [text-end note-start] 100px [note-end full-end]',
      ]),
    },
  ],
  practice: {
    task: 'Let the picture start where the text starts and run on to the right edge of the page.',
    css: photo('grid-column: text'),
    goals: [
      { what: 'column-from', is: 'exactly', value: 2 },
      { what: 'column-to', is: 'exactly', value: 4 },
    ],
    hint: 'You can use a name from one pair for the start and a name from the other pair for the end.',
  },
  remember: [
    'Names stand in square brackets, at the place of the line.',
    'name-start and name-end together can be used as name.',
    'A name that does not exist gives no error. It makes a new column.',
  ],
  experiment: 'named-lines',
  keywords: [
    'named lines',
    'square brackets',
    'line name',
    'full bleed',
    'edge to edge',
    'full width picture',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
