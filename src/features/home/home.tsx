import Link from 'next/link'
import { comparisons } from '@/content/comparisons'
import { components } from '@/content/components'
import { features, modulesByLessons } from '@/content/curriculum'
import { examples } from '@/content/examples'
import { properties } from '@/content/experiments/properties'
import { lessonLinks } from '@/content/lessons'
import { ReadyTopics } from '@/features/curriculum/ready-topics'
import { Headline } from './headline'
import { StartButton } from './start-button'

const link = 'underline underline-offset-4'

/** In the order of where the space goes: after, around, before, and shared. */
const ORDER = ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly']

export function Home() {
  const { control } = properties.find(({ property }) => property === 'justify-content')!
  const options = control.type === 'choice' ? control.options : []
  const { later } = modulesByLessons()
  const real = [
    {
      path: '/studios/components',
      title: 'Take a component apart',
      text: `${components.length} parts of real pages, from a pricing table to a chat. Select anything and change its CSS.`,
    },
    {
      path: '/studios/x-ray',
      title: 'Find out why',
      text: `${examples.length} questions people often have, such as “Why is my z-index: 999 still behind?”`,
    },
    {
      path: '/studios/compare',
      title: 'Compare two ways',
      text: `${comparisons.length} pairs side by side, such as Flexbox or Grid, and margin or gap.`,
    },
  ]
  return (
    <>
      <div className="mat">
        <div className="mx-auto max-w-7xl px-4 pt-5 pb-10 sm:px-6">
          <Headline
            values={ORDER.map((value) => {
              const { note } = options.find((option) => option.value === value)!
              return { value, note }
            })}
          />
          <StartButton lessons={lessonLinks} />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <ReadyTopics />
        <p className="mt-6 max-w-text">
          <strong className="font-semibold">{later.length} more topics are on the way.</strong>{' '}
          <span className="text-fg-2">
            Their CSS features and facts are already there:{' '}
            {later.map(({ slug, title }, index) => (
              <span key={slug}>
                {index > 0 && ', '}
                <Link href={`/learn/${slug}`} prefetch={false} className={`${link} text-fg`}>
                  {title}
                </Link>
              </span>
            ))}
            . Or{' '}
            <Link href="/learn" className={`${link} text-fg`}>
              search and filter all {features.length} features
            </Link>
            .
          </span>
        </p>
        <section aria-labelledby="real" className="mt-14">
          <h2 id="real" className="mb-4 text-section font-bold">
            Try it on something real
          </h2>
          <ul className="grid gap-x-8 gap-y-6 md:grid-cols-3">
            {real.map(({ path, title, text }) => (
              <li key={path}>
                <h3 className="font-display text-lesson font-bold">
                  <Link href={path} className={link}>
                    {title}
                  </Link>
                </h3>
                <p className="text-fg-2">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
