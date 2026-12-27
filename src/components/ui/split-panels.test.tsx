import { act, fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { SplitPanels } from './split-panels'

test('a drag keeps its last position, even when the page had no time to draw it', () => {
  const onSizeChange = vi.fn()
  render(
    <SplitPanels
      {...{ title: 'Inspector', position: 'right', open: true, size: 30, onSizeChange }}
      onOpenChange={() => {}}
      main="main"
      side="side"
    />,
  )
  const edge = screen.getByRole('separator')
  // jsdom has neither layout nor pointer capture.
  Object.assign(edge, { setPointerCapture() {}, hasPointerCapture: () => true })
  edge.parentElement!.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 500)
  fireEvent.pointerDown(edge, { button: 0, clientX: 700 })
  fireEvent.pointerMove(edge, { clientX: 650 })
  // One batch, so nothing is drawn between the last movement and the release.
  act(() => {
    edge.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX: 550 }))
    edge.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, clientX: 550 }))
  })
  expect(onSizeChange).toHaveBeenCalledExactlyOnceWith(45)
})
