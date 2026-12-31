'use client'

import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { named, simulate, type Wish } from '@/engines/css/queries'
import { MANY, stressCss, stressHtml, usual, type Stress } from '@/engines/preview/stress'
import type { Stage } from '@/features/workspace/context'
import { Section } from '@/features/workspace/section'

export type World = {
  stress: Stress
  wish: Wish
  /** What the preview shows instead, in words. */
  names: string[]
} & Pick<Stage, 'change' | 'read'>

type Options<K extends keyof Stress> = readonly { value: Stress[K]; label: string }[]
const content: { [K in 'text' | 'language' | 'items' | 'images']: Options<K> } = {
  text: [
    { value: 'usual', label: 'As written' },
    { value: 'long', label: 'Long text' },
    { value: 'short', label: 'Short text' },
  ],
  language: [
    { value: 'usual', label: 'As written' },
    { value: 'de', label: 'German words' },
    { value: 'ar', label: 'Arabic words' },
    { value: 'ja', label: 'Japanese text' },
  ],
  items: [
    { value: 'usual', label: 'As written' },
    { value: 'none', label: 'Empty' },
    { value: 'one', label: 'One entry' },
    { value: 'many', label: `${MANY} entries` },
  ],
  images: [
    { value: 'usual', label: 'As written' },
    { value: 'missing', label: 'Missing' },
    { value: 'large', label: 'Far too large' },
  ],
}
const page: { [K in 'direction' | 'writing' | 'size']: Options<K> } = {
  direction: [
    { value: 'usual', label: 'As written' },
    { value: 'rtl', label: 'Right to left' },
  ],
  writing: [
    { value: 'usual', label: 'As written' },
    { value: 'vertical-rl', label: 'Vertical' },
  ],
  size: [
    { value: 'usual', label: 'Usual' },
    { value: '150', label: '150%' },
    { value: '200', label: '200%' },
  ],
}
const titles: Record<keyof Stress, string> = {
  text: 'Length of text',
  language: 'Language',
  items: 'Longest list',
  images: 'Images',
  direction: 'Direction',
  writing: 'Writing mode',
  size: 'Text size in the browser',
}
const schemes = [
  { value: 'device', label: 'As on this device' },
  { value: 'dark', label: 'Dark (simulated)' },
  { value: 'light', label: 'Light (simulated)' },
] as const
const motions = [
  { value: 'device', label: 'As on this device' },
  { value: 'reduce', label: 'Less (simulated)' },
  { value: 'no-preference', label: 'No preference (simulated)' },
] as const

function worldOf(stress: Stress, wish: Wish): World {
  const lists = { ...content, ...page }
  const names = [
    ...(Object.keys(titles) as (keyof Stress)[])
      .filter((one) => stress[one] !== 'usual')
      .map((one) => {
        const options: readonly { value: string; label: string }[] = lists[one]
        return `${titles[one]}: ${options.find(({ value }) => value === stress[one])!.label}`
      }),
    ...(wish.scheme ? [`Colours: ${wish.scheme} (simulated)`] : []),
    ...(wish.motion
      ? [`Movement: ${wish.motion === 'reduce' ? 'less' : 'no preference'} (simulated)`]
      : []),
  ]
  if (names.length === 0) return { stress, wish, names }
  return {
    stress,
    wish,
    names,
    change: ({ html, css }) => ({
      base: stressCss(stress),
      html: stressHtml(html, stress),
      css: simulate(css, wish),
    }),
    // The X-Ray says what the code says, not what stands in for it.
    read: (measurement) => JSON.parse(named(JSON.stringify(measurement))) as typeof measurement,
  }
}

/** Difficult content and other people's settings. Only the copy in the preview changes. */
export function StressPanel({
  world,
  setWorld,
}: {
  world: World | undefined
  setWorld: (world: World) => void
}) {
  const { stress, wish } = world ?? { stress: usual, wish: {} }
  const list = <K extends keyof Stress>(name: K, options: Options<K>) => (
    <Select<string>
      key={name}
      label={titles[name]}
      value={stress[name]}
      options={options}
      onChange={(value) => setWorld(worldOf({ ...stress, [name]: value }, wish))}
    />
  )
  const grid = 'grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-3'
  return (
    <>
      <Section title="Test the content">
        <p className="mb-3 text-fg-2">
          Only the preview changes. Your HTML and CSS stay as they are. Other languages are sample
          words, not a translation.
        </p>
        <div className={grid}>
          {list('text', content.text)}
          {list('language', content.language)}
          {list('items', content.items)}
          {list('images', content.images)}
          {list('direction', page.direction)}
          {list('writing', page.writing)}
          {list('size', page.size)}
        </div>
      </Section>
      <Section title="Simulate a preference">
        <p className="mb-3 text-fg-2">
          StyleLab answers these queries in place of your browser. Your device and your browser keep
          their settings.
        </p>
        <div className={grid}>
          <Select<string>
            label="Colours"
            value={wish.scheme ?? 'device'}
            options={schemes}
            onChange={(value) =>
              setWorld(
                worldOf(stress, {
                  ...wish,
                  scheme: value === 'device' ? undefined : (value as Wish['scheme']),
                }),
              )
            }
          />
          <Select<string>
            label="Movement"
            value={wish.motion ?? 'device'}
            options={motions}
            onChange={(value) =>
              setWorld(
                worldOf(stress, {
                  ...wish,
                  motion: value === 'device' ? undefined : (value as Wish['motion']),
                }),
              )
            }
          />
        </div>
        {world && world.names.length > 0 && (
          <div className="mt-4">
            <Button onPress={() => setWorld(worldOf(usual, {}))}>Show the page as written</Button>
          </div>
        )}
      </Section>
    </>
  )
}
