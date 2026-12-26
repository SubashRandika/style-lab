import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { X } from 'lucide-react'
import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { Accordion } from './accordion'
import { Button, IconButton } from './button'
import { Dialog } from './dialog'
import { NumberField, TextField } from './field'
import { SegmentedControl } from './segmented-control'
import { Select } from './select'
import { Slider } from './slider'
import { Switch } from './switch'
import { Tabs } from './tabs'

test('Button works by keyboard and ignores presses when disabled', async () => {
  const onPress = vi.fn()
  const { rerender } = render(<Button onPress={onPress}>Save</Button>)
  await userEvent.tab()
  await userEvent.keyboard('{Enter} ')
  expect(onPress).toHaveBeenCalledTimes(2)
  rerender(
    <Button onPress={onPress} isDisabled>
      Save
    </Button>,
  )
  await userEvent.click(screen.getByRole('button'))
  expect(onPress).toHaveBeenCalledTimes(2)
})

test('IconButton is named by its label and shows it on focus', async () => {
  render(<IconButton icon={X} label="Close" />)
  expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy()
  await userEvent.tab()
  expect((await screen.findByRole('tooltip')).textContent).toBe('Close')
})

test('TextField connects its description and error to the input', () => {
  render(<TextField label="Value" description="Any CSS value" error="Not a valid value." />)
  const input = screen.getByRole('textbox', { name: 'Value' })
  expect(input.getAttribute('aria-invalid')).toBe('true')
  const described = input
    .getAttribute('aria-describedby')!
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent)
  expect(described).toEqual(expect.arrayContaining(['Any CSS value', 'Not a valid value.']))
})

test('NumberField steps with arrow keys and stays within its limits', async () => {
  const onChange = vi.fn()
  render(
    <NumberField label="Gap" defaultValue={9} minValue={0} maxValue={10} onChange={onChange} />,
  )
  await userEvent.click(screen.getByRole('textbox', { name: 'Gap' }))
  await userEvent.keyboard('{ArrowUp}{ArrowUp}')
  expect(onChange.mock.calls).toEqual([[10]])
})

function GapSlider({ onEnd }: { onEnd?: (value: number) => void }) {
  const [value, setValue] = useState(8)
  return (
    <Slider label="Gap" value={value} onChange={setValue} onChangeEnd={onEnd} max={60} unit="px" />
  )
}

test('Slider and its exact value stay in step', async () => {
  render(<GapSlider />)
  const slider = screen.getByRole<HTMLInputElement>('slider', { name: 'Gap' })
  const exact = screen.getByRole<HTMLInputElement>('textbox', { name: 'Gap, exact value' })
  await userEvent.tab()
  await userEvent.keyboard('{ArrowRight}')
  expect(exact.value).toBe('9')
  await userEvent.clear(exact)
  await userEvent.type(exact, '24{Enter}')
  expect(slider.value).toBe('24')
})

test('Clearing the exact value keeps the last valid number', async () => {
  const onEnd = vi.fn()
  render(<GapSlider onEnd={onEnd} />)
  await userEvent.clear(screen.getByRole('textbox'))
  await userEvent.tab()
  expect(screen.getByRole<HTMLInputElement>('slider').value).toBe('8')
  expect(onEnd).not.toHaveBeenCalledWith(NaN)
})

test('Select opens, moves and chooses by keyboard', async () => {
  const onChange = vi.fn()
  const options = ['flex-start', 'center', 'flex-end'].map((value) => ({ value, label: value }))
  render(
    <Select label="justify-content" options={options} value="flex-start" onChange={onChange} />,
  )
  // Only the chevron: the option's tick must not leak into the closed control.
  expect(screen.getByRole('button').querySelectorAll('svg')).toHaveLength(1)
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  expect(within(screen.getByRole('listbox')).getAllByRole('option')).toHaveLength(3)
  await userEvent.keyboard('{ArrowDown}{Enter}')
  expect(onChange).toHaveBeenCalledWith('center')
})

test('SegmentedControl always keeps one option selected', async () => {
  const onChange = vi.fn()
  const options = [
    { value: 'a', label: 'Explorer' },
    { value: 'b', label: 'Engineer' },
  ]
  render(<SegmentedControl label="Mode" options={options} value="a" onChange={onChange} />)
  expect(screen.getByRole('radiogroup', { name: 'Mode' })).toBeTruthy()
  await userEvent.click(screen.getByRole('radio', { name: 'Explorer' }))
  expect(screen.getByRole('radio', { name: 'Explorer' }).getAttribute('aria-checked')).toBe('true')
  await userEvent.click(screen.getByRole('radio', { name: 'Engineer' }))
  expect(onChange).toHaveBeenLastCalledWith('b')
})

test('Switch toggles with Space', async () => {
  const onChange = vi.fn()
  render(<Switch onChange={onChange}>Show rulers</Switch>)
  await userEvent.tab()
  await userEvent.keyboard(' ')
  expect(onChange).toHaveBeenCalledWith(true)
  expect(screen.getByRole('switch', { name: 'Show rulers' })).toBeTruthy()
})

test('Tabs move with arrow keys and skip disabled tabs', async () => {
  const tabs = [
    { id: 'css', title: 'CSS', content: 'css panel' },
    { id: 'html', title: 'HTML', content: 'html panel', isDisabled: true },
    { id: 'computed', title: 'Computed', content: 'computed panel' },
  ]
  render(<Tabs label="Code" tabs={tabs} />)
  await userEvent.tab()
  await userEvent.keyboard('{ArrowRight}')
  expect(screen.getByRole('tabpanel').textContent).toBe('computed panel')
})

test('Accordion exposes and toggles its expanded state', async () => {
  render(<Accordion items={[{ id: 'why', title: 'Why?', content: 'Because' }]} />)
  const trigger = screen.getByRole('button', { name: 'Why?' })
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
})

test('Dialog is named, closes with Escape and returns focus', async () => {
  render(
    <Dialog trigger={<Button>Reset</Button>} title="Reset experiment?">
      Your changes will be lost.
    </Dialog>,
  )
  const trigger = screen.getByRole('button', { name: 'Reset' })
  await userEvent.click(trigger)
  const dialog = screen.getByRole('dialog', { name: 'Reset experiment?' })
  expect(dialog.contains(document.activeElement)).toBe(true)
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
})
