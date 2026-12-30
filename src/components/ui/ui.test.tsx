import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { X } from 'lucide-react'
import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { Accordion } from './accordion'
import { Button } from './button'
import { IconButton } from './icon-button'
import { NumberField, TextField } from './field'
import { hasPicture, Picture } from './picture'
import { SegmentedControl } from './segmented-control'
import { Select } from './select'
import { Slider } from './slider'
import { Switch } from './switch'
import { Tabs } from './tabs'
import { ValueTiles } from './value-tiles'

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
  expect(screen.getByRole('radio', { name: 'Explorer' }).matches(':checked')).toBe(true)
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

const notes = { start: 'At the front', center: 'In the middle', end: 'At the back' }
const tiles = Object.entries(notes).map(([value, note]) => ({ value, note }))

function Align({ options = tiles, first = 'start' }) {
  const [value, setValue] = useState<string | undefined>(first)
  return <ValueTiles label="align-items" options={options} value={value} onChange={setValue} />
}

test('ValueTiles are radio buttons that arrow keys move through', async () => {
  render(<Align />)
  expect(screen.getByRole('radiogroup', { name: 'align-items' })).toBeTruthy()
  await userEvent.tab()
  await userEvent.keyboard('{ArrowRight}')
  expect(screen.getByRole('radio', { name: /center/ }).matches(':checked')).toBe(true)
})

test('up to four ValueTiles each show their note', () => {
  render(<Align />)
  for (const note of Object.values(notes))
    expect(screen.getByText(note).closest('.sr-only')).toBeNull()
})

test('with more ValueTiles only the chosen note shows, but every tile is still named by its own', async () => {
  const more = [
    ...tiles,
    { value: 'stretch', note: 'As tall as all' },
    { value: 'baseline', note: 'By text' },
  ]
  render(<Align options={more} />)
  const visible = () =>
    more.filter(({ note }) => screen.getAllByText(note).some((one) => !one.closest('.sr-only')))
  expect(visible().map(({ value }) => value)).toEqual(['start'])
  for (const { value, note } of more)
    expect(screen.getByRole('radio', { name: `${value} ${note}` })).toBeTruthy()
  await userEvent.click(screen.getByRole('radio', { name: /baseline/ }))
  expect(visible().map(({ value }) => value)).toEqual(['baseline'])
})

test('a value that no tile has leaves all of them open', () => {
  render(<Align first="calc(1px)" />)
  expect(screen.getAllByRole('radio').some((one) => one.matches(':checked'))).toBe(false)
})

test('a Picture is laid out by the value it stands for, and as a grid where that matters', () => {
  const { container, rerender } = render(
    <Picture property="justify-content" value="center" layout="flex" />,
  )
  const box = () => container.firstElementChild as HTMLElement
  expect(box().style.justifyContent).toBe('center')
  expect(box().style.display).toBe('flex')
  expect(box().getAttribute('aria-hidden')).toBe('true')
  rerender(<Picture property="justify-content" value="stretch" layout="grid" />)
  expect(box().style.display).toBe('grid')
  rerender(<Picture property="align-self" value="end" layout="flex" />)
  expect([...box().children].map((bar) => (bar as HTMLElement).style.alignSelf)).toEqual([
    '',
    'end',
    '',
  ])
  expect(hasPicture('flex-wrap')).toBe(true)
  expect(hasPicture('box-sizing')).toBe(false)
})

test('Tabs can be opened from outside, and keep what was typed in a kept tab', async () => {
  function Steps() {
    const [at, setAt] = useState('try')
    return (
      <>
        <button onClick={() => setAt('why')}>Next</button>
        <Tabs
          label="Steps"
          selected={at}
          onSelect={setAt}
          tabs={[
            { id: 'try', title: 'Try', content: <input aria-label="Answer" />, keep: true },
            { id: 'why', title: 'Why', content: 'Because' },
          ]}
        />
      </>
    )
  }
  render(<Steps />)
  await userEvent.type(screen.getByRole('textbox', { name: 'Answer' }), 'wider')
  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByRole('tab', { selected: true }).textContent).toBe('Why')
  await userEvent.click(screen.getByRole('tab', { name: 'Try' }))
  expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' }).value).toBe('wider')
})
