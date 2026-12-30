import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import { Edge, EdgeButtons } from './edge'

const height = innerHeight
beforeAll(() => {
  innerHeight = 500
})
afterAll(() => {
  innerHeight = height
})

// Both panels have 35%. The one on the left grows to the right, the one at the bottom upwards.
const cases = [
  { position: 'left', at: { clientX: 350 }, bigger: 'ArrowRight', smaller: 'ArrowLeft' },
  { position: 'bottom', at: { clientY: 325 }, bigger: 'ArrowUp', smaller: 'ArrowDown' },
] as const

/** Where the pointer is when the panel has this size. */
const pointer = (position: 'left' | 'bottom', size: number) =>
  position === 'left' ? { clientX: size * 10 } : { clientY: 500 - size * 5 }

function setUp(position: 'left' | 'bottom', open = true) {
  const onSizeChange = vi.fn()
  const onOpenChange = vi.fn()
  render(
    <div>
      <Edge
        {...{ name: 'inspector', position, controls: 'panel', open, size: 35 }}
        {...{ onSizeChange, onOpenChange }}
      />
    </div>,
  )
  const edge = screen.getByRole('separator', { name: 'Resize inspector' })
  // jsdom has neither layout nor pointer capture.
  Object.assign(edge, { setPointerCapture() {}, hasPointerCapture: () => true })
  edge.parentElement!.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 2000)
  return { edge, onSizeChange, onOpenChange }
}

for (const { position, at, bigger, smaller } of cases) {
  test(`${position}: a drag keeps its last position, even when it was never drawn`, () => {
    const { edge, onSizeChange } = setUp(position)
    fireEvent.pointerDown(edge, { button: 0, ...at })
    fireEvent.pointerMove(edge, pointer(position, 40))
    // One batch, so nothing is drawn between the last movement and the release.
    act(() => {
      for (const type of ['pointermove', 'pointerup'])
        edge.dispatchEvent(new MouseEvent(type, { bubbles: true, ...pointer(position, 45) }))
    })
    expect(onSizeChange).toHaveBeenCalledExactlyOnceWith(45)
  })

  test(`${position}: dragged far below its smallest size, it closes`, () => {
    const { edge, onOpenChange } = setUp(position)
    fireEvent.pointerDown(edge, { button: 0, ...at })
    fireEvent.pointerMove(edge, pointer(position, 12))
    expect(onOpenChange).not.toHaveBeenCalled()
    fireEvent.pointerMove(edge, pointer(position, 8))
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  test(`${position}: closed by a drag, it keeps the size for the next time`, () => {
    const { edge, onSizeChange } = setUp(position, false)
    fireEvent.pointerDown(edge, { button: 0, ...pointer(position, 0) })
    fireEvent.pointerMove(edge, pointer(position, 4))
    fireEvent.pointerUp(edge)
    expect(onSizeChange).not.toHaveBeenCalled()
    expect(edge.parentElement!.style.getPropertyValue(`--${position}`)).toBe('35')
  })

  test(`${position}: a closed one can be pulled out again`, () => {
    const { edge, onOpenChange } = setUp(position, false)
    fireEvent.pointerDown(edge, { button: 0, ...pointer(position, 0) })
    fireEvent.pointerMove(edge, pointer(position, 15))
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
  })

  test(`${position}: keys change the size, within its limits`, () => {
    const { edge, onSizeChange, onOpenChange } = setUp(position)
    const press = (key: string) => {
      fireEvent.keyDown(edge, { key })
      return onSizeChange.mock.lastCall![0] as number
    }
    expect(press(bigger)).toBe(40)
    expect(press(smaller)).toBe(30)
    // Home moves the edge to the left or the top, and End the other way.
    expect(press('Home')).toBe(position === 'left' ? 20 : 60)
    expect(press('End')).toBe(position === 'left' ? 60 : 20)
    fireEvent.keyDown(edge, { key: 'Enter' })
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })
}

test('the edge says where it is', () => {
  const { edge } = setUp('left')
  expect(edge.getAttribute('aria-orientation')).toBe('vertical')
  expect(edge.getAttribute('aria-valuenow')).toBe('35')
})

test('buttons do the same without dragging, and stop at the limits', () => {
  const onSizeChange = vi.fn()
  const buttons = (size: number) => (
    <EdgeButtons {...{ name: 'code', position: 'bottom', size, onSizeChange }} />
  )
  const { rerender } = render(buttons(35))
  const disabled = (name: string) =>
    screen.getByRole<HTMLButtonElement>('button', { name }).disabled
  fireEvent.click(screen.getByRole('button', { name: 'Make code taller' }))
  fireEvent.click(screen.getByRole('button', { name: 'Make code shorter' }))
  expect(onSizeChange.mock.calls).toEqual([[45], [25]])
  rerender(buttons(60))
  expect(disabled('Make code taller')).toBe(true)
  rerender(buttons(20))
  expect(disabled('Make code shorter')).toBe(true)
})
