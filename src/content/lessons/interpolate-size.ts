import { rule } from './css'
import type { Lesson } from './schema'

export const interpolateSize: Lesson = {
  module: 'box-model',
  slug: 'interpolate-size',
  title: 'interpolate-size',
  code: true,
  tier: 'compact',
  facts: ['property:interpolate-size'],
  summary: 'Lets a height or a width move smoothly to and from auto.',
  why: 'A transition goes from one length to another, and auto is not a length: the browser finds out what it means only when it lays out the page. So a change to auto normally jumps. With allow-keywords the browser works out the final size first, and then moves to it.',
  visual:
    'Change the height from 24px to auto and back. In a browser that has interpolate-size, the answer opens smoothly with allow-keywords and jumps with numeric-only. If your device asks for less motion, it always jumps.',
  examples: [
    {
      experiment: 'notice-height',
      note: 'If a text should always be readable, do not fold it at all. Give the box a height that can grow.',
    },
  ],
  related: [
    { id: 'property:height', note: 'The size that changes here.' },
    { id: 'property:transition', note: 'Does the moving. Without it, every change jumps.' },
    {
      id: 'lesson:box-model/intrinsic-sizes',
      note: 'min-content, max-content and fit-content become possible ends of a transition too.',
    },
  ],
  mistakes: [
    {
      title: 'Expecting it to move by itself',
      text: 'It only allows the movement. The transition still has to name the property that changes. Here there is none, so the answer jumps.',
      css: rule(
        '.answer',
        'interpolate-size: allow-keywords; height: 24px; overflow: hidden; background-color: #dfe6f0',
      ),
    },
    {
      title: 'Repeating it on every element',
      text: 'It is inherited. One declaration on :root allows it for the whole page.',
    },
  ],
  experiment: 'interpolate-size',
  keywords: ['animate height auto', 'transition height auto', 'accordion', 'details', 'smooth'],
  done: ['lesson', 'controls', 'example', 'visualisation', 'tests'],
}
