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
]
