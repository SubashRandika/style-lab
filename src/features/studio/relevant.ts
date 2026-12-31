import type { Mode } from '@/content/modes'
import type { Measurement } from '@/engines/preview/messages'

export type Group = { why: string; properties: string[] }

const REPLACED = /^(img|video|svg|canvas)$/
const FIELD = /^(input|select|textarea)$/

/**
 * The properties worth changing on the target, and why. It asks what the browser made of the
 * element, not what the code says. The first list of a group is what Explorer shows.
 */
export function relevant(measurement: Measurement, mode: Mode): Group[] {
  const { target, inside, hasText, elements } = measurement
  if (!target) return []
  const { computed, border } = target
  const display = computed.display ?? ''
  const tag = elements.find(({ path }) => path === target.path)?.tag ?? ''
  if (display === 'none')
    return [
      {
        why: 'It is not on the page now, so only this makes a difference.',
        properties: ['display'],
      },
    ]
  const groups: Group[] = []
  const add = (when: boolean, why: string, basics: string[], more: string[]) => {
    const properties = mode === 'explorer' ? basics : [...basics, ...more]
    if (when && properties.length > 0) groups.push({ why, properties })
  }
  const wraps = computed['flex-wrap'] !== 'nowrap'
  const words = hasText || FIELD.test(tag)
  const picture = REPLACED.test(tag)
  // Width, height and margins above and below do nothing on a word in a line.
  const inline = display === 'inline' && !picture && !FIELD.test(tag)
  // The browser sizes and places the parts of a table itself.
  const table = display.startsWith('table-')

  add(
    words,
    'It has text.',
    ['font-size', 'color'],
    ['font-weight', 'line-height', ...(inline ? [] : ['text-align'])],
  )
  add(
    tag === 'img' || tag === 'video',
    'It is a picture. These decide its shape.',
    ['aspect-ratio'],
    ['object-fit'],
  )
  add(
    display.includes('flex'),
    'It is a flex container. These arrange what is in it.',
    ['justify-content', 'gap'],
    ['flex-direction', 'align-items', 'flex-wrap', ...(wraps ? ['align-content'] : [])],
  )
  add(
    display.includes('grid'),
    'It is a grid container. These arrange what is in it.',
    ['grid-template-columns', 'gap'],
    ['grid-template-rows', 'grid-auto-flow', 'justify-items', 'align-items'],
  )
  add(
    inside === 'flex',
    'It is an item of a flex container. These decide its share and its place.',
    ['flex-grow'],
    ['flex-shrink', 'flex-basis', 'align-self', 'order', 'z-index'],
  )
  add(
    inside === 'grid',
    'It is an item of a grid. These decide its place.',
    ['grid-column'],
    ['grid-row', 'justify-self', 'align-self', 'order', 'z-index'],
  )
  add(
    tag !== 'svg',
    'Every box has these.',
    ['padding', 'background-color', ...(table ? [] : ['border-radius'])],
    [
      ...(table || inline ? [] : ['margin', 'box-shadow']),
      ...(border.some((side) => side > 0) ? ['border-width', 'border-color'] : []),
    ],
  )
  add(
    !inline && !table,
    'Its size can be set.',
    ['max-width'],
    ['width', 'height', 'min-height', 'box-sizing'],
  )
  add(
    !table,
    'What kind of box it is.',
    [],
    ['display', 'position', ...(inline ? [] : ['overflow'])],
  )
  add(
    /relative|absolute|fixed|sticky/.test(computed.position ?? ''),
    'It has a position of its own. These move it.',
    [],
    ['top', 'right', 'bottom', 'left', 'z-index'],
  )
  add(
    !inline,
    'These move, turn and scale it. Nothing around it makes room.',
    ['translate', 'rotate', 'scale'],
    ['transform', 'transform-origin', 'backface-visibility'],
  )
  add(
    !inline,
    'These are for what is inside it, in three dimensions.',
    [],
    ['perspective', 'perspective-origin', 'transform-style'],
  )
  add(true, 'These decide how it is painted with the others.', [], ['opacity', 'isolation'])

  // A property is listed once, where it matters most.
  const seen = new Set<string>()
  return groups
    .map(({ why, properties }) => ({
      why,
      properties: properties.filter((one) => !seen.has(one) && seen.add(one)),
    }))
    .filter(({ properties }) => properties.length > 0)
}
