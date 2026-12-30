'use client'

import { Copy, Redo2, RotateCcw, Undo2 } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { Accordion } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { IconButton } from '@/components/ui/icon-button'
import { buttonClass, type ButtonVariant } from '@/components/ui/button-class'
import { Dialog } from '@/components/ui/dialog'
import { Edge, EdgeButtons } from '@/components/ui/edge'
import { NumberField, TextField, inputClass } from '@/components/ui/field'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { NativeSelect } from '@/components/ui/native-select'
import { Select } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Tabs } from '@/components/ui/tabs'
import { hasPicture, Picture, type Layout } from '@/components/ui/picture'
import { ValueTiles } from '@/components/ui/value-tiles'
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

const tiles: { property: string; layout: Layout; options: { value: string; note?: string }[] }[] = [
  {
    property: 'align-items',
    layout: 'flex',
    options: [
      { value: 'stretch', note: 'As tall as the line.' },
      { value: 'flex-start', note: 'At the start of the line.' },
      { value: 'center', note: 'In the middle.' },
      { value: 'flex-end', note: 'At the end of the line.' },
    ],
  },
  {
    property: 'justify-content',
    layout: 'flex',
    options: [
      { value: 'flex-start', note: 'All the free space goes after the last item.' },
      { value: 'center', note: 'Half goes before the first item, half after the last.' },
      { value: 'flex-end', note: 'All the free space goes before the first item.' },
      { value: 'space-between', note: 'Shared equally between items.' },
      { value: 'space-around', note: 'The same amount on both sides of each item.' },
      { value: 'space-evenly', note: 'The same amount everywhere.' },
    ],
  },
  ...[
    { property: 'flex-direction', values: ['row', 'row-reverse', 'column', 'column-reverse'] },
    { property: 'flex-wrap', values: ['nowrap', 'wrap', 'wrap-reverse'] },
    { property: 'align-content', values: ['flex-start', 'center', 'space-between', 'stretch'] },
    { property: 'align-self', values: ['auto', 'flex-start', 'center', 'flex-end'] },
  ].map(({ property, values }) => ({
    property,
    layout: 'flex' as const,
    options: values.map((value) => ({ value })),
  })),
  ...[
    { property: 'justify-items', values: ['stretch', 'start', 'center', 'end'] },
    { property: 'place-items', values: ['stretch', 'start', 'center', 'end'] },
    { property: 'grid-auto-flow', values: ['row', 'column'] },
    { property: 'justify-content', values: ['stretch', 'start', 'space-between'] },
  ].map(({ property, values }) => ({
    property,
    layout: 'grid' as const,
    options: values.map((value) => ({ value })),
  })),
  {
    property: 'box-sizing',
    layout: 'flex',
    options: [
      { value: 'content-box', note: 'The width is only the content.' },
      { value: 'border-box', note: 'The width includes padding and border.' },
    ],
  },
]

function TileGroup({ property, layout, options }: (typeof tiles)[number]) {
  const [value, setValue] = useState(options[0]!.value)
  return (
    <div>
      <p className="mb-2 font-mono">
        {property}
        {layout === 'grid' && ', in a grid'}
      </p>
      <ValueTiles
        label={layout === 'grid' ? `${property}, in a grid` : property}
        options={options}
        value={value}
        onChange={setValue}
        picture={
          hasPicture(property)
            ? (one) => <Picture property={property} value={one} layout={layout} />
            : undefined
        }
      />
    </div>
  )
}

export function TilesDemo() {
  return (
    <div className="flex flex-col gap-6">
      {tiles.map((one) => (
        <TileGroup key={one.property + one.layout} {...one} />
      ))}
    </div>
  )
}

/** The same controls with the colours of the mat, and a panel that gets the usual ones back. */
export function MatDemo() {
  return (
    <div className="mat flex flex-col gap-5 rounded-panel p-5">
      <p>
        Text on the mat, with{' '}
        <a href="#on-the-mat" className="underline underline-offset-4">
          a link
        </a>
        .
      </p>
      <ButtonDemo />
      <IconButtonDemo />
      <SegmentedDemo />
      <SwitchDemo />
      <SelectDemo />
      <div className="panel flex flex-col gap-5 rounded-panel p-5">
        <p>
          A panel on the mat, with a measured value of{' '}
          <span className="font-mono text-measure">284.9px</span>.
        </p>
        <ButtonDemo />
        <SwitchDemo />
      </div>
      <div className="paper grid min-h-20 place-items-center bg-fg text-mat">
        Paper, where a preview is
      </div>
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
  const edge = { name: 'inspector', position: 'left', size, onSizeChange: setSize } as const
  return (
    <div
      className={`grid h-40 border border-line ${open ? 'grid-cols-[calc(var(--left)*1%)_1rem_minmax(0,1fr)]' : 'grid-cols-[0_1rem_minmax(0,1fr)]'}`}
      style={{ '--left': size } as CSSProperties}
    >
      <div id="panels-demo" className="overflow-hidden">
        <div hidden={!open} className="p-3">
          <Switch defaultSelected>Snap to grid</Switch>
        </div>
      </div>
      <Edge {...edge} controls="panels-demo" open={open} onOpenChange={setOpen} />
      <div className="flex flex-wrap content-start items-center gap-1 p-3">
        {open && <EdgeButtons {...edge} />}
        <Button onPress={() => setOpen(!open)}>{open ? 'Hide inspector' : 'Show inspector'}</Button>
      </div>
    </div>
  )
}
