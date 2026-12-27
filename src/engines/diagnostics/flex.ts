import type { Flex, FlexItem, FlexLine, Way } from '@/engines/preview/messages'

const round = (number: number) => Math.round(number * 100) / 100

/** Whether the main axis runs sideways. */
export const isLevel = ({ main }: { main: Way }) => main === 'right' || main === 'left'

/** The size along the main axis, and how much of it came from growing or went by shrinking. */
export const sizeOf = (flex: Flex, { rect }: FlexItem) => rect[isLevel(flex) ? 'width' : 'height']
export const changeIn = (flex: Flex, item: FlexItem) => round(sizeOf(flex, item) - item.base)

/** Space along the main axis that is still empty, after items and auto margins took theirs. */
export const leftOver = (flex: Flex, { room, items }: FlexLine) =>
  room === null
    ? null
    : round(items.reduce((rest, item) => rest - changeIn(flex, item) - item.auto, room))

/** The space beside an item across its line: on the side where the line starts, and on the other. */
export function besides(flex: Flex, { rect }: FlexItem, across: NonNullable<FlexLine['across']>) {
  const [at, size] = isLevel(flex) ? (['y', 'height'] as const) : (['x', 'width'] as const)
  const before = round(rect[at] - across.start)
  const after = round(across.start + across.size - rect[at] - rect[size])
  return flex.cross === 'down' || flex.cross === 'right' ? [before, after] : [after, before]
}

/** The line and the item for one element. */
export function findItem(flex: Flex | null, path: string | undefined) {
  for (const line of flex?.lines ?? []) {
    const item = line.items.find((one) => one.path === path)
    if (item) return { flex: flex!, line, item }
  }
}
