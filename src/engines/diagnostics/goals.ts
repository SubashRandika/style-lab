import type { Measured } from '@/engines/preview/messages'

export type Goal = {
  what: 'width' | 'height' | 'padding' | 'border'
  is: 'exactly' | 'at-least' | 'at-most'
  value: number
}

const NAMES: Record<Goal['what'], string> = {
  width: 'Width on screen',
  height: 'Height on screen',
  padding: 'Padding on every side',
  border: 'Border on every side',
}
export const goalText = ({ what, is, value }: Goal) =>
  `${NAMES[what]}: ${is === 'exactly' ? '' : `${is.replace('-', ' ')} `}${value}px`

/** Browsers round sizes to parts of a pixel. */
const CLOSE = 0.5

/** Checks the result on screen, never the code, so every way of getting there counts. */
export function checkGoal({ what, is, value }: Goal, box: Measured) {
  const sizes = what === 'padding' || what === 'border' ? box[what] : [box.rect[what]]
  const met = sizes.every((size) =>
    is === 'exactly'
      ? Math.abs(size - value) <= CLOSE
      : is === 'at-least'
        ? size >= value - CLOSE
        : size <= value + CLOSE,
  )
  return {
    met,
    now: [...new Set(sizes)].map((size) => `${Math.round(size * 10) / 10}px`).join(', '),
  }
}
