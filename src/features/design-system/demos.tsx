'use client'

import { Copy, Redo2, RotateCcw, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { Accordion } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { IconButton } from '@/components/ui/icon-button'
import { buttonClass, type ButtonVariant } from '@/components/ui/button-class'
import { Dialog } from '@/components/ui/dialog'
import { NumberField, TextField, inputClass } from '@/components/ui/field'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { NativeSelect } from '@/components/ui/native-select'
import { Select } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { SplitPanels } from '@/components/ui/split-panels'
import { Switch } from '@/components/ui/switch'
import { Tabs } from '@/components/ui/tabs'
import { Highlighted } from '@/features/workspace/highlighted'

const variants: { variant: ButtonVariant; label: string }[] = [
  { variant: 'primary', label: 'Save experiment' },
  { variant: 'secondary', label: 'Compare' },
  { variant: 'quiet', label: 'Skip' },
]
const states = {
  Default: {},
  Hover: { 'data-hovered': true },
  Focus: { 'data-focus-visible': true },
  Pressed: { 'data-pressed': true },
  Disabled: { 'data-disabled': true, 'aria-disabled': true },
}

/** Pictures of each state. They are not real controls, so they are hidden from assistive technology. */
function Specimens({ render }: { render: (attributes: object) => React.ReactNode }) {
  return (
    <div aria-hidden className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-4">
      {Object.entries(states).map(([name, attributes]) => (
        <div key={name} className="flex flex-col items-start gap-2">
          <span className="text-fg-2">{name}</span>
          {render(attributes)}
        </div>
      ))}
    </div>
  )
}

export function ButtonDemo() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-3">
        {variants.map(({ variant, label }) => (
          <Button key={variant} variant={variant}>
            {label}
          </Button>
        ))}
        <Button isDisabled>Unavailable</Button>
      </div>
      <Specimens
        render={(attributes) =>
          variants.map(({ variant, label }) => (
            <span key={variant} {...attributes} className={buttonClass(variant)}>
              {label}
            </span>
          ))
        }
      />
    </div>
  )
}

export function IconButtonDemo() {
  return (
    <div className="flex gap-1">
      <IconButton icon={Undo2} label="Undo" />
      <IconButton icon={Redo2} label="Redo" isDisabled />
      <IconButton icon={RotateCcw} label="Reset" />
      <IconButton icon={Copy} label="Copy CSS" variant="secondary" />
    </div>
  )
}

export function TextFieldDemo() {
  const [value, setValue] = useState('middle')
  const known = ['flex-start', 'center', 'flex-end', 'space-between']
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField
          label="Custom value for justify-content"
          code
          value={value}
          onChange={setValue}
          description={`Try ${known.join(', ')}`}
          error={
            known.includes(value) ? undefined : `“${value}” is not one of the values listed here.`
          }
        />
        <TextField label="Experiment name" placeholder="Header with even gaps" />
        <TextField label="Selector" code defaultValue=".site-nav" isDisabled />
      </div>
      <Specimens
        render={(attributes) => (
          <span {...attributes} className={`${inputClass} inline-flex items-center font-mono`}>
            center
          </span>
        )}
      />
    </div>
  )
}

export function NumberFieldDemo() {
  const [columns, setColumns] = useState(13)
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <NumberField label="Padding" defaultValue={16} minValue={0} unit="px" />
      <NumberField
        label="Columns"
        value={columns}
        onChange={setColumns}
        minValue={1}
        error={columns > 12 ? 'Use 12 columns or fewer.' : undefined}
      />
      <NumberField label="Order" defaultValue={0} isDisabled />
    </div>
  )
}

const alignments = ['stretch', 'flex-start', 'center', 'flex-end', 'baseline'] as const

export function SelectDemo() {
  const [value, setValue] = useState<(typeof alignments)[number]>('center')
  const options = alignments.map((option) => ({ value: option, label: option }))
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Select label="align-items" code options={options} value={value} onChange={setValue} />
      <Select
        label="align-self"
        code
        options={options}
        value="stretch"
        onChange={() => {}}
        isDisabled
      />
      <NativeSelect
        label="On reading pages"
        options={options}
        value={value}
        onChange={(next) => setValue(next as typeof value)}
      />
    </div>
  )
}

export function SliderDemo() {
  const [gap, setGap] = useState(8)
  const [radius, setRadius] = useState(1.5)
  return (
    <div className="flex max-w-lg flex-col gap-4">
      <Slider code label="gap" value={gap} onChange={setGap} max={60} unit="px" />
      <Slider
        code
        label="border-radius"
        value={radius}
        onChange={setRadius}
        max={4}
        step={0.25}
        unit="rem"
      />
      <Slider code label="opacity" value={40} onChange={() => {}} unit="%" isDisabled />
    </div>
  )
}

export function SegmentedDemo() {
  const [direction, setDirection] = useState<'row' | 'column'>('row')
  const options = [
    { value: 'row', label: 'Row' },
    { value: 'column', label: 'Column' },
  ] as const
  return (
    <div className="flex flex-wrap gap-4">
      <SegmentedControl
        label="Direction"
        options={options}
        value={direction}
        onChange={setDirection}
      />
      <SegmentedControl
        label="Locked direction"
        options={options}
        value="row"
        onChange={() => {}}
        isDisabled
      />
    </div>
  )
}

export function SwitchDemo() {
  return (
    <div className="flex flex-wrap gap-6">
      <Switch defaultSelected>Show rulers</Switch>
      <Switch>Ask me to predict first</Switch>
      <Switch isDisabled>Sync both previews</Switch>
    </div>
  )
}

export function TabsDemo() {
  return (
    <Tabs
      label="Code"
      tabs={[
        {
          id: 'css',
          title: 'CSS',
          content: (
            <pre className="font-mono">
              <Highlighted language="css" code={'.site-nav {\n  display: flex;\n  gap: 8px;\n}'} />
            </pre>
          ),
        },
        {
          id: 'html',
          title: 'HTML',
          content: (
            <pre className="overflow-auto font-mono">
              <Highlighted
                language="html"
                code={'<nav class="site-nav">\n  <a href="#">Jackets</a>\n</nav>'}
              />
            </pre>
          ),
        },
        { id: 'computed', title: 'Computed', content: null, isDisabled: true },
      ]}
    />
  )
}

export function DialogDemo() {
  const [status, setStatus] = useState('')
  return (
    <div className="flex items-center gap-4">
      <Dialog
        trigger="Reset experiment"
        title="Reset experiment?"
        actions={(close) => (
          <>
            <Button onPress={close}>Keep changes</Button>
            <Button
              variant="primary"
              onPress={() => {
                setStatus('Experiment reset (example only)')
                close()
              }}
            >
              Reset experiment
            </Button>
          </>
        )}
      >
        This removes your 6 changes and brings back the original example.
      </Dialog>
      <span role="status" className="text-fg-2">
        {status}
      </span>
    </div>
  )
}

export function AccordionDemo() {
  return (
    <Accordion
      defaultOpen={['nothing']}
      items={[
        {
          id: 'nothing',
          title: 'Why did nothing move?',
          content:
            'justify-content shares out leftover space. If the items already fill the container, there is none.',
        },
        {
          id: 'margin',
          title: 'Can I use margin instead?',
          content: 'Yes. An auto margin takes the free space before justify-content gets any.',
        },
      ]}
    />
  )
}

export function PanelsDemo() {
  const [open, setOpen] = useState(true)
  const [size, setSize] = useState(35)
  return (
    <div className="border border-line md:h-56">
      <SplitPanels
        title="Inspector"
        position="right"
        open={open}
        onOpenChange={setOpen}
        size={size}
        onSizeChange={setSize}
        main={<p className="p-4 text-fg-2">The preview goes here.</p>}
        side={
          <div className="px-4">
            <Switch defaultSelected>Snap to grid</Switch>
          </div>
        }
      />
    </div>
  )
}
