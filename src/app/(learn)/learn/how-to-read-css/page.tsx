import type { Metadata } from 'next'
import { Page } from '@/components/layout/page'
import { ButtonLink } from '@/components/ui/button-link'
import { lessonLinks } from '@/content/lessons'

const title = 'How to read a CSS rule'
const summary =
  'A web page is made of boxes. A CSS rule picks some of them and says how they should look.'

export const metadata: Metadata = { title, description: summary }

const parts = [
  [
    'Selector',
    '.note',
    'Which elements the rule is about. A dot means a class, so this one picks everything with class="note" in the HTML.',
  ],
  ['Braces', '{ }', 'Everything between them belongs to that selector.'],
  [
    'Property',
    'padding',
    'What you want to change. Here it is the space between the edge of the box and its text.',
  ],
  ['Value', '16px', 'What it should become. Every property has its own list of values it accepts.'],
  [
    'Semicolon',
    ';',
    'Where the value ends. Forget it, and the browser reads the next line as part of the value, understands neither and ignores both.',
  ],
] as const

const selectors = [
  ['p', 'Every paragraph'],
  ['.note', 'Every element with class="note"'],
  ['#menu', 'The element with id="menu"'],
  ['.card p', 'Every paragraph inside an element with class="card"'],
] as const

const habits = [
  [
    'A mistake does no harm',
    'The browser skips a line it does not understand and reads on. Nothing breaks, but nothing tells you either.',
  ],
  [
    'The last one wins',
    'When a rule sets the same property twice, the browser uses the later line, as long as it accepts the value.',
  ],
  ['A length needs a unit', 'Write 16px, not 16. Only 0 can do without one.'],
  [
    'Notes are for people',
    'The browser skips everything between /* and */. You can use it to switch a line off for a moment.',
  ],
] as const

/** The value is yellow, like everywhere else: it is the part you change. */
const Piece = ({ code, label, value }: { code: string; label: string; value?: boolean }) => (
  <span className="flex flex-col">
    <code
      className={`mb-1 self-start text-section font-medium sm:text-title sm:leading-tight ${value ? 'rounded-control bg-accent px-1 text-on-accent' : ''}`}
    >
      {code}
    </code>
    <span className="border-t border-control pt-1 pr-2 text-fg-2">{label}</span>
  </span>
)

const Heading = ({ children }: { children: string }) => (
  <h2 className="mt-10 mb-3 text-section font-semibold">{children}</h2>
)

export default function PrimerPage() {
  return (
    <Page title={title} summary={summary}>
      <div className="flex flex-col gap-4 rounded-panel bg-surface-2 p-4 sm:p-6">
        <p className="flex gap-3">
          <Piece code=".note" label="selector" />
          <Piece code="{" label="opening brace" />
        </p>
        <p className="flex gap-2 pl-4 sm:gap-3 sm:pl-10">
          <Piece code="padding:" label="property" />
          <Piece code="16px" label="value" value />
          <Piece code=";" label="semicolon" />
        </p>
        <p className="flex">
          <Piece code="}" label="closing brace" />
        </p>
      </div>
      <dl className="mt-6">
        {parts.map(([name, code, text]) => (
          <div
            key={name}
            className="grid gap-x-6 border-t border-line py-3 sm:grid-cols-[11rem_1fr]"
          >
            <dt className="font-medium">
              {name} <code className="ml-1 font-normal">{code}</code>
            </dt>
            <dd className="max-w-text text-fg-2">{text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 max-w-text">
        A property together with its value is called a declaration. A rule can hold as many as you
        like, one below the other.
      </p>

      <Heading>What this rule does</Heading>
      <p className="mb-4 max-w-text">
        The HTML says what is on the page: <code>{'<p class="note">Closed on Mondays</p>'}</code>.
        The rule only changes how it looks.
      </p>
      <div className="flex flex-wrap items-start gap-x-10 gap-y-4">
        {[
          ['Without the rule', ''],
          ['With the rule', 'p-4'],
        ].map(([label, padding]) => (
          <figure key={label}>
            <figcaption className="mb-2 text-fg-2">{label}</figcaption>
            <p className={`bg-surface-2 ${padding}`}>Closed on Mondays</p>
          </figure>
        ))}
      </div>

      <Heading>Selectors you will meet first</Heading>
      <dl>
        {selectors.map(([code, text]) => (
          <div
            key={code}
            className="grid gap-x-6 border-t border-line py-3 sm:grid-cols-[11rem_1fr]"
          >
            <dt>
              <code>{code}</code>
            </dt>
            <dd className="text-fg-2">{text}</dd>
          </div>
        ))}
      </dl>

      <Heading>Good to know before you change one</Heading>
      <dl className="mb-8">
        {habits.map(([name, text]) => (
          <div
            key={name}
            className="grid gap-x-6 border-t border-line py-3 sm:grid-cols-[11rem_1fr]"
          >
            <dt className="font-medium">{name}</dt>
            <dd className="max-w-text text-fg-2">{text}</dd>
          </div>
        ))}
      </dl>
      <ButtonLink variant="primary" href={lessonLinks[0]!.path}>
        Open the first lesson
      </ButtonLink>
    </Page>
  )
}
