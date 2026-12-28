export type Note = { id: string; text: string; instead: string[] }

const old = (name: string, standard: string): Note => ({
  id: `property:${name}`,
  text: `An early name for ${standard}, from before it was standard. New browsers keep it only so that old pages still work.`,
  instead: [`property:${standard}`],
})
const soon = (name: string, width: string, height: string): Note => ({
  id: `property:${name}`,
  text: `Will set ${width} and ${height} in one declaration. No finished browser version has it yet, so set the two on their own.`,
  instead: [`property:${width}`, `property:${height}`],
})

/** The first version of Flexbox, from 2009. Browsers knew it with a prefix only. */
const first = (name: string, standard: string, text: string): Note => ({
  id: `property:${name}`,
  text: `Part of the first version of Flexbox, from 2009. Browsers only knew it with a prefix, as -webkit-${name}, together with display: -webkit-box. ${text}`,
  instead: [`property:${standard}`],
})

/**
 * Features that get no lesson, because there is something better to use. Checked in curriculum.ts.
 */
export const notes: Note[] = [
  old('-webkit-logical-width', 'inline-size'),
  old('-webkit-logical-height', 'block-size'),
  old('-webkit-min-logical-width', 'min-inline-size'),
  old('-webkit-min-logical-height', 'min-block-size'),
  old('-webkit-max-logical-width', 'max-inline-size'),
  old('-webkit-max-logical-height', 'max-block-size'),
  soon('size', 'width', 'height'),
  soon('min-size', 'min-width', 'min-height'),
  soon('max-size', 'max-width', 'max-height'),
  first('box-align', 'align-items', 'It decided where items sit across the line.'),
  first('box-direction', 'flex-direction', 'It could turn the order of the items around.'),
  first('box-flex', 'flex', 'It was a single number for growing and shrinking.'),
  first('box-flex-group', 'flex', 'It let some items grow before others. Nothing replaces that.'),
  first('box-lines', 'flex-wrap', 'It was meant for wrapping, but hardly any browser had it.'),
  first('box-ordinal-group', 'order', 'It moved an item to another place, counting from 1.'),
  {
    ...first(
      'box-orient',
      'flex-direction',
      'It chose between a row and a column. You still meet it in CSS that cuts off a text after a few lines, beside -webkit-line-clamp.',
    ),
    instead: ['property:flex-direction', 'property:line-clamp'],
  },
  first('box-pack', 'justify-content', 'It shared out the free space along the line.'),
  {
    id: 'property:fit-tolerance',
    text: 'Belongs to a new kind of grid that packs items of different heights closely together, called grid lanes or masonry. It says how much taller one column may be before the next item goes to another one. Hardly any browser has this layout yet, so use an ordinary grid.',
    instead: ['property:grid-auto-flow', 'property:grid-template-columns'],
  },
]
