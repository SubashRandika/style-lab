import { rule } from './css'
import type { Lesson } from './schema'

const photo = (declarations: string) => rule('.photo', declarations)

export const aspectRatio: Lesson = {
  module: 'box-model',
  slug: 'aspect-ratio',
  title: 'aspect-ratio',
  code: true,
  tier: 'full',
  facts: ['property:aspect-ratio'],
  summary: 'Gives a box a shape. You set one size, and the browser works out the other.',
  why: 'Pictures and videos arrive later than the text around them. If the browser knows their shape, it can keep the right space free, and nothing jumps when they appear. A shape also holds on every screen, while a fixed height fits only one width.',
  predict: {
    text: 'aspect-ratio goes from 16 / 9 to 1 / 1, and the width stays the same. What happens to the height?',
    css: photo('width: 100%; aspect-ratio: 1 / 1; object-fit: cover'),
    what: 'height',
    why: 'The width is set and the height is not, so the browser works out the height. In a square it is as large as the width.',
  },
  visual:
    'Drag the width, and the height follows. Then set a height as well: both sizes are decided, and the ratio has nothing left to do.',
  examples: [
    {
      experiment: 'round-portrait',
      note: 'A round portrait needs a square box, whatever the shape of the photo is.',
    },
  ],
  related: [
    { id: 'property:width', note: 'Set this one, and leave the height to the ratio.' },
    { id: 'property:height', note: 'Or the other way round.' },
    {
      id: 'property:object-fit',
      note: 'Decides what happens to a picture whose own shape is different.',
    },
    { id: 'property:min-height', note: 'A limit can still change the shape.' },
  ],
  mistakes: [
    {
      title: 'Setting the width and the height as well',
      text: 'Then there is nothing left to work out, and the browser ignores the ratio. Leave one of the two on auto.',
      css: photo('width: 200px; height: 200px; aspect-ratio: 16 / 9; object-fit: cover'),
    },
    {
      title: 'Forgetting object-fit on a picture',
      text: 'The picture is stretched to the new shape, and the round sun becomes an oval. object-fit: cover keeps its shape and cuts off the rest.',
      css: photo('width: 100%; aspect-ratio: 1 / 1'),
    },
  ],
  comparison: {
    text: 'The same picture at the same width. A keeps the shape it has, B is cut to a square.',
    a: photo('width: 100%'),
    b: photo('width: 100%; aspect-ratio: 1 / 1; object-fit: cover'),
  },
  advanced: [
    {
      title: 'The ratio follows box-sizing',
      text: 'With border-box the whole box has the shape. With content-box only the content has it, and padding comes on top.',
      css: photo(
        'box-sizing: border-box; width: 240px; padding: 20px; aspect-ratio: 16 / 9; object-fit: cover',
      ),
    },
    {
      title: 'On a box with text, the ratio is only a wish',
      text: 'If the text needs more room, the box becomes taller. With min-height: 0 it keeps its shape, and the text sticks out.',
    },
  ],
  practice: {
    task: 'The picture should be 240px wide on screen and have the shape 4 to 3, which makes it 180px tall.',
    css: photo('width: 100%; aspect-ratio: 16 / 9; object-fit: cover'),
    goals: [
      { what: 'width', is: 'exactly', value: 240 },
      { what: 'height', is: 'exactly', value: 180 },
    ],
    hint: 'Set one size and the ratio. The other size follows.',
  },
  remember: [
    'One size comes from you, the other from the ratio.',
    'It works only while one of the two is left to the browser.',
    'For pictures, add object-fit: cover.',
  ],
  experiment: 'aspect-ratio',
  keywords: [
    'shape',
    'square',
    '16:9',
    'proportions',
    'picture stretched',
    'video',
    'layout shift',
  ],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
