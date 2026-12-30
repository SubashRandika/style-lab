import type { ReactNode } from 'react'
import { ThemeSwitch } from '@/components/layout/theme-switch'
import { Wordmark } from '@/components/layout/wordmark'
import * as Demo from './demos'

// Tailwind only generates classes it can find as whole words, so each one is written out.
const colours = [
  ['mat', 'bg-mat', 'Header, page titles, behind the preview'],
  ['on-mat', 'bg-on-mat', 'Text on the mat'],
  ['bg', 'bg-bg', 'Pages and panels'],
  ['surface-1', 'bg-surface-1', 'Popovers and dialogs'],
  ['surface-2', 'bg-surface-2', 'Hovered rows and quiet areas'],
  ['fg', 'bg-fg', 'Main text'],
  ['fg-2', 'bg-fg-2', 'Secondary text'],
  ['accent', 'bg-accent', 'Only as a fill: what you can change or have chosen'],
  ['measure', 'bg-measure', 'Browser measurements only'],
  ['control', 'bg-control', 'Borders of controls'],
  ['line', 'bg-line', 'Decorative dividers'],
  ['success', 'bg-success', 'Status'],
  ['warning', 'bg-warning', 'Status'],
  ['error', 'bg-error', 'Status'],
  ['code-name', 'bg-code-name', 'Selectors and tags'],
  ['code-property', 'bg-code-property', 'Properties and attributes'],
  ['code-value', 'bg-code-value', 'Values in CSS'],
  ['code-string', 'bg-code-string', 'Quoted text in code'],
] as const

const layers = [
  ['Margin', 'border-box-margin text-box-margin'],
  ['Border', 'border-box-border text-box-border'],
  ['Padding', 'border-box-padding text-box-padding'],
  ['Content, or an item', 'border-box-content text-box-content'],
  ['Line of items', 'border-flex-line text-flex-line'],
  ['Free space', 'border-flex-free text-flex-free'],
  ['Gap', 'border-flex-gap text-flex-gap'],
] as const

const type = [
  ['text-title font-display font-bold', 'Page title, 34 to 46', 'Margin collapsing'],
  ['text-title font-mono font-medium', 'Page title for a property, 34 to 46', 'justify-content'],
  ['text-step font-display font-bold', 'Step of a lesson, 38', 'Your guess first'],
  ['text-section font-display font-bold', 'Section title, 23', 'What happened'],
  [
    'text-lesson',
    'Lesson text, 19',
    'Free space is what remains after every item and gap has taken its share.',
  ],
  ['text-ui', 'Interface text, 16', 'Works together with'],
  ['text-label', 'Small text, 14', 'Measured by the browser'],
  ['text-tick font-mono', 'Rulers and drawings only, 12', '284.9px'],
] as const

const spaces = [
  ['4', 'w-1'],
  ['8', 'w-2'],
  ['12', 'w-3'],
  ['16', 'w-4'],
  ['24', 'w-6'],
  ['32', 'w-8'],
  ['48', 'w-12'],
] as const

const controls: { title: string; use: string; demo: ReactNode }[] = [
  {
    title: 'Button',
    use: 'One primary button per view. The label says exactly what will happen.',
    demo: <Demo.ButtonDemo />,
  },
  {
    title: 'Icon button',
    use: 'For familiar actions in toolbars. Hover or focus one to see its name.',
    demo: <Demo.IconButtonDemo />,
  },
  {
    title: 'Text field',
    use: 'For names and custom CSS values. An error says what is wrong.',
    demo: <Demo.TextFieldDemo />,
  },
  {
    title: 'Number field',
    use: 'For exact values. Arrow keys change the number by one step.',
    demo: <Demo.NumberFieldDemo />,
  },
  {
    title: 'Select',
    use: 'For five or more options. Type to jump to one. Reading pages use the browser’s own list, which loads faster.',
    demo: <Demo.SelectDemo />,
  },
  {
    title: 'Slider',
    use: 'For values worth exploring by feel. The number beside it sets an exact value.',
    demo: <Demo.SliderDemo />,
  },
  {
    title: 'Segmented control',
    use: 'For two to four short options.',
    demo: <Demo.SegmentedDemo />,
  },
  {
    title: 'Value tiles',
    use: 'For the values of the property a page is about. The pictures are real boxes with that value.',
    demo: <Demo.TilesDemo />,
  },
  { title: 'Switch', use: 'For settings that apply straight away.', demo: <Demo.SwitchDemo /> },
  {
    title: 'Tabs',
    use: 'For views of the same thing. Move between them with the arrow keys.',
    demo: <Demo.TabsDemo />,
  },
  {
    title: 'Accordion',
    use: 'For detail that most people can skip.',
    demo: <Demo.AccordionDemo />,
  },
  {
    title: 'Dialog',
    use: 'Only when a decision is needed before continuing. Escape closes it.',
    demo: <Demo.DialogDemo />,
  },
  {
    title: 'Resizable panels',
    use: 'Drag the edge, focus it and use the arrow keys, or use the buttons.',
    demo: <Demo.PanelsDemo />,
  },
  {
    title: 'On the mat',
    use: 'Controls take the colour of the text around them. A panel gets the usual colours back.',
    demo: <Demo.MatDemo />,
  },
]

const slug = (title: string) => title.toLowerCase().replaceAll(' ', '-')

function Section({ title, use, children }: { title: string; use: string; children: ReactNode }) {
  return (
    <section aria-labelledby={slug(title)} className="border-t border-line py-8">
      <h2 id={slug(title)} className="scroll-mt-20 text-section font-semibold">
        {title}
      </h2>
      <p className="mb-5 max-w-[70ch] text-fg-2">{use}</p>
      {children}
    </section>
  )
}

function Mark({ children, title, text }: { children: ReactNode; title: string; text: string }) {
  return (
    <li className="flex items-center gap-4">
      <svg width="64" height="20" viewBox="0 0 64 20" fill="none" aria-hidden className="shrink-0">
        {children}
      </svg>
      <span>
        <strong className="font-medium">{title}</strong>
        <span className="block text-fg-2">{text}</span>
      </span>
    </li>
  )
}

export function DesignSystem() {
  const foundations = ['Meaning of colour', 'Colour', 'Type', 'Space']
  return (
    <>
      <a
        href="#main"
        className="sr-only z-20 bg-surface-1 focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-10 flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-bg px-4 py-2 sm:px-6">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the router link would push this page over its budget */}
        <a href="/" className="rounded-control">
          <Wordmark />
        </a>
        <ThemeSwitch />
      </header>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[11rem_minmax(0,1fr)]">
        <nav
          aria-label="On this page"
          className="sticky top-14 hidden max-h-[calc(100dvh-3.5rem)] self-start overflow-auto py-8 lg:block"
        >
          <ul>
            {[...foundations, ...controls.map((control) => control.title)].map((title) => (
              <li key={title}>
                <a
                  href={`#${slug(title)}`}
                  className="block rounded-control px-2 py-1 text-fg-2 -outline-offset-2 hover:bg-surface-2 hover:text-fg"
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <main id="main" tabIndex={-1} className="min-w-0 py-8 outline-none">
          <h1 className="mb-2 text-title font-semibold">Design system</h1>
          <p className="mb-8 max-w-[70ch] text-lesson text-fg-2">
            Every colour, text size and control that StyleLab is built from. All the controls here
            work, so try them with a mouse, a finger or only the keyboard.
          </p>

          <Section
            title="Meaning of colour"
            use="Colour tells you what kind of thing you are looking at. Line style repeats the message, so it never depends on colour alone."
          >
            <ul className="grid gap-5 sm:grid-cols-3">
              <Mark title="You can change it" text="Controls and selections">
                <path d="M2 10h60" className="stroke-fg" strokeWidth="3" />
                <circle cx="32" cy="10" r="7" className="fill-accent" />
              </Mark>
              <Mark title="The browser measured it" text="Solid line with end marks">
                <path d="M2 10h60M2 4v12M62 4v12" className="stroke-measure" strokeWidth="1.5" />
              </Mark>
              <Mark title="We are explaining it" text="Dashed line">
                <path
                  d="M2 10h60"
                  className="stroke-fg-2"
                  strokeWidth="1.5"
                  strokeDasharray="6 5"
                />
              </Mark>
            </ul>
          </Section>

          <Section
            title="Colour"
            use="Components use these names and never raw values. Each one has a light and a dark version."
          >
            <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
              {colours.map(([name, swatch, use]) => (
                <li key={name} className="flex items-center gap-3">
                  <span
                    className={`size-9 shrink-0 rounded-control border border-control ${swatch}`}
                  />
                  <span>
                    <code className="font-mono">{name}</code>
                    <span className="block text-fg-2">{use}</span>
                  </span>
                </li>
              ))}
            </ul>
            <h3 className="mb-3 mt-8 font-medium">Box model layers</h3>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {layers.map(([name, className]) => (
                <li
                  key={name}
                  className={`rounded-control border-2 px-3 py-2 font-medium ${className}`}
                >
                  {name}
                </li>
              ))}
            </ul>
          </Section>

          <Section
            title="Type"
            use="Barlow for reading, its condensed form for titles. Red Hat Mono only for code and measured values."
          >
            <dl className="flex flex-col gap-4">
              {type.map(([className, name, sample]) => (
                <div key={name} className="flex flex-wrap items-baseline gap-x-6">
                  <dt className="w-56 shrink-0 text-fg-2">{name}</dt>
                  <dd className={className}>{sample}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section
            title="Space"
            use="Distances come from this scale, in pixels at the default text size."
          >
            <ul className="flex flex-wrap items-end gap-6">
              {spaces.map(([size, width]) => (
                <li key={size} className="flex flex-col gap-1 font-mono">
                  <span className={`h-8 bg-control ${width}`} />
                  {size}
                </li>
              ))}
            </ul>
          </Section>

          {controls.map(({ title, use, demo }) => (
            <Section key={title} title={title} use={use}>
              {demo}
            </Section>
          ))}
        </main>
      </div>
    </>
  )
}
