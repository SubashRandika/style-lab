import type { Control } from '@/content/experiments/schema'
import { besides, changeIn, findItem, isLevel, leftOver, sizeOf } from '@/engines/diagnostics/flex'
import { linesOf, measureAcross, measureFlow } from '@/engines/diagnostics/flow'
import type { Measurement } from '@/engines/preview/messages'
import { explainGrid } from './explain-grid'
import { count, px, range, raw, same, type Part } from './parts'

export type { Part }

const round = (value: number) => Math.round(value * 100) / 100
const inOrder = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true })

/** What the last change did. Every number is measured, so the text cannot disagree with the page. */
export function explain(property: string, control: Control, measurement: Measurement): Part[] {
  const { target, available, next, emptyPercentage } = measurement
  if (!target) return []
  const { rect, margin, border, padding, content, overflow, computed, items } = target
  const value = computed[property] ?? ''
  // Chromium reports flex-start as flow-start, and flex-end as flow-end.
  // Some browsers write the normal word row as well.
  // The browser reports a shadow in its own notation, so its note is left out.
  const written = value.replace(/^flow-/, 'flex-').replace(/^row dense$/, 'dense')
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

  const sticksOut: Part[] =
    overflow.x > 0 ? [' Its content sticks out by ', px(overflow.x), '.'] : []

  /** The space to the next element. The browser reports it, but not how two margins combine. */
  const below = (): Part[] => {
    if (!next) return []
    const gap = next.y - rect.y - rect.height
    const both = [margin[2], next.margin[0]] as const
    const one = Math.max(...both) > 0 ? Math.max(...both) : Math.min(...both)
    const base = [' The next element starts ', px(gap), ' below this one.']
    if (both.includes(0) || !same([gap, one]) || same([gap, both[0] + both[1]])) return base
    return [
      ...base,
      ' That element has a margin of ',
      px(both[1]),
      ' above. The space is not the sum of the two, because they have collapsed into one margin.',
    ]
  }

  const grid = explainGrid(property, note ?? '', measurement)
  if (grid) return grid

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
    case 'flex-grow': {
      const found = findItem(measurement.around, target.path)
      if (!found) return []
      const { flex, line, item } = found
      const [now, change] = [sizeOf(flex, item), changeIn(flex, item)]
      const size = isLevel(flex) ? 'wide' : 'tall'
      const left = leftOver(flex, line)
      if (line.room === null || left === null) return ['On screen it is ', px(now), ` ${size}.`]
      if (line.room <= 0)
        return ['Nothing is left over on its line. The item is ', px(now), ` ${size}.`]
      const over: Part[] = [px(line.room), ' was left over on its line. ']
      if (item.grow === 0)
        return [...over, 'With 0 the item takes none of it and stays ', px(now), ` ${size}.`]
      const all = line.items.reduce((sum, { grow }) => sum + grow, 0)
      return [
        ...over,
        'The item started at ',
        px(item.base),
        ', took ',
        px(change),
        ' of that and is now ',
        px(now),
        ` ${size}.`,
        ...(all === item.grow
          ? [
              ' It is the only item that grows.',
              all < 1
                ? ' Below 1 it takes only that part of the space.'
                : ' Any number from 1 up gives the same result.',
            ]
          : [' Its share is ', raw(`${item.grow}`), ' of ', raw(`${round(all)}`), '.']),
        ...(item.held === 'max'
          ? [' It cannot get any larger, so it took less than its share.']
          : []),
        ...(item.held === 'min'
          ? [' Its share alone would be too small for it, so it has its smallest size.']
          : []),
        ...(left > 0.05 ? [' Still free: ', px(left), '.'] : []),
      ]
    }
    case 'flex-shrink':
    case 'flex-basis':
    case 'flex': {
      const found = findItem(measurement.around, target.path)
      if (!found) return []
      const { flex, line, item } = found
      const change = changeIn(flex, item)
      const size = isLevel(flex) ? 'wide' : 'tall'
      const all = line.items.reduce((sum, one) => sum + Math.min(0, changeIn(flex, one)), 0)
      return [
        ...(line.room === null
          ? []
          : line.room < 0
            ? ['The items on its line need ', px(-line.room), ' more than there is. ']
            : [px(line.room), ' was left over on its line. ']),
        'The item started at ',
        px(item.base),
        change === 0 ? ' and stayed ' : change > 0 ? ', grew by ' : ', gave up ',
        ...(change === 0 ? [] : [px(Math.abs(change)), ' and is now ']),
        px(sizeOf(flex, item)),
        ` ${size}.`,
        ...(change < 0 && all < change ? [' All items together gave up ', px(-all), '.'] : []),
        ...(item.held === 'min' ? [' It cannot get any smaller.'] : []),
        ...(item.held === 'max' ? [' It cannot get any larger.'] : []),
      ]
    }
    case 'align-self': {
      const found = findItem(measurement.around, target.path)
      if (!found?.line.across) return []
      const { flex, line, item } = found
      const [before, after] = besides(flex, item, line.across!)
      const level = isLevel(flex)
      return [
        `${note ?? ''} Its line is `,
        px(line.across!.size),
        ` ${level ? 'tall' : 'wide'} and the item is `,
        px(item.rect[level ? 'height' : 'width']),
        `. You see `,
        px(before!),
        ' before it and ',
        px(after!),
        ' after it, across the line.',
      ]
    }
    case 'order': {
      const flex = measurement.around
      const placed = flex?.lines.flatMap(({ items }) => items.map(({ path }) => path)) ?? []
      if (placed.length === 0) return []
      const now = placed.indexOf(target.path) + 1
      const written = [...placed].sort(inOrder).indexOf(target.path) + 1
      return [
        'In the HTML it is item ',
        raw(`${written}`),
        ' of ',
        raw(`${placed.length}`),
        '. The browser places it as number ',
        raw(`${now}`),
        now === written ? '.' : '. Keyboards and screen readers still follow the HTML.',
      ]
    }
    case 'margin-left': {
      const found = findItem(measurement.around, target.path)
      return [
        'The margin on the left is ',
        px(margin[3]),
        '.',
        ...(found && found.item.auto > 0
          ? [' Auto margins of this item took ', px(found.item.auto), ' of the free space.']
          : []),
        ' The box itself is ',
        ...size,
        '.',
      ]
    }
    case 'flex-direction': {
      const flow = measureFlow(target)
      if (!flow || !/flex/.test(computed.display ?? '')) return []
      return [
        `${note ?? ''} `,
        ...(flow.apart.length > 0
          ? ['Between the items you see ', ...range(flow.apart), '. ']
          : []),
        'The container is ',
        ...size,
        '.',
      ]
    }
    case 'gap': {
      const flow = measureFlow(target)
      if (!flow || flow.between.length === 0) break
      const lines = measureAcross(target)?.between ?? []
      return [
        'Between the items you see ',
        ...range(flow.apart),
        ...(lines.length > 0 ? [', and between the lines ', ...range(lines)] : []),
        '. The gap itself is ',
        px(flow.gap),
        '.',
        ...(Math.max(...flow.between) - flow.gap > 0.2
          ? [' The rest is free space that was shared out between the items.']
          : []),
        ...sticksOut,
      ]
    }
    case 'flex-wrap':
    case 'flex-line-count': {
      const flow = measureFlow(target)
      if (!flow) return []
      return [
        `The ${count(items.length, 'item')} sit on `,
        raw(count(flow.lines, 'line')),
        '. The container is ',
        ...size,
        '.',
        ...(overflow.x > 0 ? sticksOut : [' Nothing sticks out.']),
      ]
    }
    case 'align-items': {
      const across = measureAcross(target)
      if (!across) break
      if (!across.beside)
        return [
          `${note ?? ''} The items sit on `,
          raw(count(across.between.length + 1, 'line')),
          ', and each line does this on its own.',
        ]
      const row = across.axis === 'y'
      return [
        `${note ?? ''} The line is `,
        px(across.size),
        row ? ' tall. Above the items you see ' : ' wide. On the left of the items you see ',
        ...range(across.beside.map(([before]) => before)),
        row ? ', and below them ' : ', and on the right ',
        ...range(across.beside.map(([, after]) => after)),
        '.',
      ]
    }
    case 'align-content': {
      const across = measureAcross(target)
      if (!across) return [`${note ?? ''} The box is `, ...size, '.']
      if (computed['flex-wrap'] === 'nowrap')
        return ['There is one line, and it fills the container: ', px(across.size), '.']
      const row = across.axis === 'y'
      const { before, between, after } = across
      return [
        `${note ?? ''} The items sit on `,
        raw(count(between.length + 1, 'line')),
        '. You see ',
        px(before),
        row ? ' above the items' : ' on their left',
        ...(between.length > 0 ? [', ', ...range(between), ' between the lines'] : []),
        ' and ',
        px(after),
        row ? ' below them.' : ' on their right.',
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
        ...sticksOut,
      ]
    case 'min-width':
    case 'max-width':
    case 'min-height':
    case 'max-height': {
      const axis = property.endsWith('width') ? 'width' : 'height'
      const limit = (name: string) => {
        const [, number] = /^([\d.]+)px$/.exec(computed[`${name}-${axis}`] ?? '') ?? []
        return number === undefined ? undefined : Number(number)
      }
      const [low, high] = [limit('min'), limit('max')]
      const whole = computed['box-sizing'] === 'border-box'
      const now = (whole ? rect : content)[axis]
      const at = (one?: number) => one !== undefined && one > 0 && same([now, one])
      // An item of a flex container has a smallest size, even when nobody set one.
      const found = findItem(measurement.around, target.path)
      const own =
        axis === 'width' &&
        found?.item.held === 'min' &&
        isLevel(found.flex) &&
        computed['min-width'] === 'auto'
      return [
        `The ${whole ? 'box' : 'content'} is `,
        px(now),
        axis === 'width' ? ' wide' : ' tall',
        at(low)
          ? `, the least that min-${axis} allows.${high !== undefined && low! > high ? ` max-${axis} asks for less, but the minimum wins.` : ''}`
          : at(high)
            ? `, the most that max-${axis} allows.`
            : own
              ? '. With auto, an item does not get smaller than its content needs.'
              : ', so it has not reached a limit.',
        ' The whole box is ',
        ...size,
        '.',
        ...(overflow.y > 0 ? [' Its content sticks out by ', px(overflow.y), '.'] : sticksOut),
      ]
    }
    case 'aspect-ratio': {
      const box = computed['box-sizing'] === 'border-box' ? rect : content
      return [
        'On screen it is ',
        ...size,
        '. Its width is ',
        raw(`${Math.round((box.width / box.height) * 100) / 100}`),
        ' times its height.',
      ]
    }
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
        ...(emptyPercentage ? [' The browser used auto here.'] : []),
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
        ...below(),
        ' The box itself is ',
        ...size,
        '.',
      ]
    case 'margin-bottom':
      return ['The margin below is ', px(margin[2]), '.', ...below()]
    case 'margin-trim': {
      const [first, last] = [items[0], items.at(-1)]
      if (!first || !last) break
      return [
        'Inside the padding, the first child starts after ',
        px(first.y - content.y),
        ' and the last one ends ',
        px(content.y + content.height - last.y - last.height),
        ' before the end. The whole box is ',
        ...size,
        '.',
      ]
    }
    case 'border-width':
      return [
        'The border takes ',
        px(border[0]),
        ' above, ',
        px(border[1]),
        ' right, ',
        px(border[2]),
        ' below and ',
        px(border[3]),
        ' left. The whole box is ',
        ...size,
        ', and ',
        px(content.width),
        ' of that width is content.',
      ]
    case 'padding-inline-start': {
      const mode = computed['writing-mode'] ?? ''
      const back = (computed.direction === 'rtl') !== (mode === 'sideways-lr')
      const side = mode.startsWith('horizontal') ? (back ? 1 : 3) : back ? 2 : 0
      return [
        `Each line of text starts ${['at the top', 'on the right', 'at the bottom', 'on the left'][side]}, so the start padding is there: `,
        px(padding[side]!),
        '. The whole box is ',
        ...size,
        '.',
      ]
    }
    case 'border-radius':
      return [
        'The browser uses a radius of ',
        raw(value),
        '. The box is still ',
        ...size,
        ', and its neighbours have not moved.',
      ]
    case 'color':
    case 'border-color':
      return ['The browser reads the colour as ', raw(value), '. Nothing has moved.']
    case 'font-size':
      return ['The letters are ', raw(value), ' in size. The box is ', ...size, '.']
    case 'line-height':
      return value === 'normal'
        ? ['The font decides how high a line is. The box is ', ...size, '.']
        : [
            'Every line is ',
            raw(value),
            ' high, with letters of ',
            raw(computed['font-size'] ?? ''),
            '. The box is ',
            ...size,
            '.',
          ]
    case 'text-align':
      return [`${note || 'The browser places the lines.'} The box is still `, ...size, '.']
    case 'box-shadow':
      return [
        value === 'none'
          ? 'There is no shadow. The box is '
          : 'The shadow takes up no space: the box is still ',
        ...size,
        '.',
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
    case 'z-index':
      if (computed.position === 'static' && !measurement.inside)
        return [
          'It has position: static and no flex or grid container around it, so it has no level.',
        ]
      return value === 'auto'
        ? ['It has no level of its own. The X-Ray for stacking shows what it is painted with.']
        : [
            'Its level is ',
            raw(value),
            ', and it only counts among its neighbours in the same stacking context. The X-Ray for stacking shows them.',
          ]
    case 'isolation':
      return [note ?? '', ' Nothing has moved: the box is ', ...size, '.']
    case 'opacity':
      return Number(value) < 1
        ? [
            'The element and everything in it are drawn at ',
            raw(`${Math.round(Number(value) * 100)}%`),
            '. Below 100% it is a stacking context, so what is inside stays together. The box is still ',
            ...size,
            '.',
          ]
        : ['It hides nothing of what is behind it through transparency. The box is ', ...size, '.']
    case 'overflow':
      return [
        note ?? '',
        ...(sticksOut.length ? sticksOut : [' Everything in it fits.']),
        ' The box is ',
        ...size,
        '.',
      ]
    case 'position':
      return [
        `${note ?? ''} The box is `,
        ...size,
        ', and starts ',
        px(rect.x),
        ' from the left and ',
        px(rect.y),
        ' from the top of what you see of the page.',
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
  }
  return value ? ['The browser uses ', raw(value), '. The box is ', ...size, '.'] : []
}

export const plainText = (parts: Part[]) =>
  parts.map((part) => (typeof part === 'string' ? part : part.measured)).join('')
