import type { Control } from '@/content/experiments/schema'
import { linesOf, measureFlow } from '@/engines/diagnostics/flow'
import type { Measurement } from '@/engines/preview/messages'

/** Plain text is ours. An object holds something the browser measured, and is shown differently. */
export type Part = string | { measured: string }

const px = (value: number): Part => ({ measured: `${Math.round(value * 10) / 10}px` })
const raw = (value: string): Part => ({ measured: value })
const count = (value: number, one: string, many = `${one}s`) =>
  `${value} ${value === 1 ? one : many}`
const same = (values: number[]) => Math.max(...values) - Math.min(...values) <= 0.2

/** What the last change did. Every number is measured, so the text cannot disagree with the page. */
export function explain(property: string, control: Control, measurement: Measurement): Part[] {
  const { target, available, next } = measurement
  if (!target) return []
  const { rect, margin, border, padding, content, overflow, computed, items } = target
  const value = computed[property] ?? ''
  // Chromium reports flex-start as flow-start, and flex-end as flow-end.
  const written = value.replace(/^flow-/, 'flex-')
  const note =
    control.type === 'choice'
      ? control.options.find((option) => option.value === written)?.note
      : ''
  const size: Part[] = [px(rect.width), ' wide and ', px(rect.height), ' tall']
  if (computed.display === 'none') return ['It takes up no space: it is ', ...size, '.']

  /** What surrounds the content. Whatever padding and border do not explain is a scrollbar. */
  const around = (axis: 'width' | 'height', a: 0 | 3, b: 1 | 2): Part[] => {
    const rest = rect[axis] - content[axis]
    const bar = rest - padding[a] - padding[b] - border[a] - border[b] > 0.05
    return [px(rest), bar ? ' of padding, border and scrollbar' : ' of padding and border']
  }

  switch (property) {
    case 'justify-content': {
      const flow = measureFlow(target)
      if (!flow) return []
      if (flow.lines > 1 && /flex/.test(computed.display ?? ''))
        return [
          `The items sit on ${flow.lines} lines. Each line shares out its own free space. `,
          note ?? '',
        ]
      if (flow.free <= 0)
        return flow.free < 0
          ? ['The items need ', px(-flow.free), ' more than there is, so there is none to share.']
          : ['Nothing is left over after the items and gaps, so every value looks the same.']
      const [start, end] = flow.axis === 'x' ? ['left', 'right'] : ['top', 'bottom']
      const between: Part[] =
        flow.between.length === 0
          ? []
          : same(flow.between)
            ? [
                ', ',
                px(flow.between[0]!),
                flow.between.length === 1 ? ' between the items' : ' between each pair of items',
              ]
            : [
                ', between items from ',
                px(Math.min(...flow.between)),
                ' to ',
                px(Math.max(...flow.between)),
              ]
      return [
        px(flow.free),
        ` was left over after the items and gaps. ${note ?? ''} You see `,
        px(flow.before),
        ` at the ${start} edge`,
        ...between,
        ' and ',
        px(flow.after),
        ` at the ${end} edge.`,
        ...(flow.gap > 0 && between.length > 0
          ? [' The space between items includes the ', px(flow.gap), ' gap.']
          : []),
      ]
    }
    case 'width':
      return [
        'On screen it is ',
        px(rect.width),
        ' wide: ',
        px(content.width),
        ' of content and ',
        ...around('width', 3, 1),
        '. Its parent offers ',
        px(available),
        '.',
        ...(overflow.x > 0 ? [' Its content sticks out by ', px(overflow.x), '.'] : []),
      ]
    case 'box-sizing':
      return [
        `${note ?? ''} On screen the box is `,
        px(rect.width),
        ' wide: ',
        px(content.width),
        ' of content and ',
        ...around('width', 3, 1),
        '.',
      ]
    case 'height':
      return [
        'On screen it is ',
        px(rect.height),
        ' tall: ',
        px(content.height),
        ' of content area and ',
        ...around('height', 0, 2),
        '.',
        ...(overflow.y > 0
          ? [' The content does not fit and sticks out by ', px(overflow.y), '.']
          : [' The content fits.']),
      ]
    case 'padding':
      return [
        'Inside the edge there is ',
        px(padding[0]),
        ' above, ',
        px(padding[1]),
        ' right, ',
        px(padding[2]),
        ' below and ',
        px(padding[3]),
        ' left. That leaves ',
        px(content.width),
        ' by ',
        px(content.height),
        ' for the content. The whole box is ',
        ...size,
        '.',
      ]
    case 'margin':
      return [
        'Outside the edge there is ',
        px(margin[0]),
        ' above, ',
        px(margin[1]),
        ' right, ',
        px(margin[2]),
        ' below and ',
        px(margin[3]),
        ' left.',
        ...(next
          ? [' The next element starts ', px(next.y - rect.y - rect.height), ' below this one.']
          : []),
        ' The box itself stays ',
        ...size,
        '.',
      ]
    case 'border-radius':
      return [
        'The browser uses a radius of ',
        raw(value),
        '. The box is still ',
        ...size,
        ', and its neighbours have not moved.',
      ]
    case 'background-color':
      return [
        'The browser reads the colour as ',
        raw(value),
        '. It fills ',
        px(rect.width),
        ' by ',
        px(rect.height),
        ', padding included.',
      ]
    case 'display': {
      const lines = linesOf(items).length
      return [
        `${note ?? ''} It is `,
        ...size,
        `, in a parent that offers `,
        px(available),
        '.',
        ...(items.length > 0
          ? [
              ` Its ${count(items.length, 'child', 'children')} sit on `,
              raw(count(lines, 'line')),
              '.',
            ]
          : []),
      ]
    }
    default:
      return ['The browser uses ', raw(value), '.']
  }
}

export const plainText = (parts: Part[]) =>
  parts.map((part) => (typeof part === 'string' ? part : part.measured)).join('')
