import Link from 'next/link'
import type { ReactNode } from 'react'
import { modulesByLessons } from '@/content/curriculum'

const tile = 'rounded-paper bg-control'

/** Real boxes, so each picture is an example of its topic. A test checks that every topic has one. */
const pictures: Record<string, ReactNode> = {
  // A rule: its selector, two declarations inside, and the end.
  fundamentals: (
    <div className="flex h-full flex-col justify-between p-3 sm:p-4">
      <div className="h-1/6 w-2/5 rounded-paper bg-accent" />
      {['w-1/2', 'w-1/3'].map((value) => (
        <div key={value} className="flex h-1/6 gap-2 pl-[12%]">
          <div className={`w-1/3 ${tile}`} />
          <div className={`${value} ${tile}`} />
        </div>
      ))}
      <div className={`h-1/6 w-[6%] ${tile}`} />
    </div>
  ),
  // Some of the elements are picked, and those further inside are not.
  selectors: (
    <div className="flex h-full flex-col justify-between p-3 sm:p-4">
      <div className="h-1/5 rounded-paper bg-accent" />
      <div className="flex h-2/5 flex-col justify-between border-l-4 border-control pl-3">
        <div className={`h-2/5 ${tile}`} />
        <div className={`h-2/5 ${tile}`} />
      </div>
      <div className="h-1/5 rounded-paper bg-accent" />
    </div>
  ),
  'box-model': (
    <div className="h-full rounded-paper bg-box-margin/40 p-3 sm:p-4">
      <div className="h-full bg-box-padding/40 p-3 sm:p-4">
        <div className="h-full bg-box-content/50" />
      </div>
    </div>
  ),
  flexbox: (
    <div className="flex h-full items-center justify-between p-3">
      <div className={`h-1/2 w-1/5 ${tile}`} />
      <div className="h-4/5 w-1/5 rounded-paper bg-accent" />
      <div className={`h-1/2 w-1/5 ${tile}`} />
    </div>
  ),
  grid: (
    <div className="grid h-full grid-cols-[2fr_1fr_1fr] grid-rows-2 gap-2 p-3">
      <div className="row-span-2 rounded-paper bg-accent" />
      <div className={tile} />
      <div className={tile} />
      <div className={tile} />
      <div className={tile} />
    </div>
  ),
}

/** The topics that have lessons. */
export function ReadyTopics() {
  return (
    <section aria-labelledby="ready">
      <h2 id="ready" className="mb-4 text-section font-bold">
        Ready to learn
      </h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {modulesByLessons().ready.map(({ module, count }) => (
          <li
            key={module.slug}
            className="group relative overflow-hidden rounded-panel bg-surface-2 max-md:grid max-md:grid-cols-[8rem_1fr]"
          >
            <div aria-hidden className="mat p-3 md:h-40 md:p-5">
              <div className="panel paper mx-auto h-full max-w-64 max-md:min-h-20">
                {pictures[module.slug]}
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-display text-lesson font-bold">
                <Link
                  href={`/learn/${module.slug}`}
                  className="underline-offset-4 group-hover:underline after:absolute after:inset-0 after:rounded-panel focus-visible:after:outline-3 focus-visible:after:-outline-offset-4 focus-visible:after:outline-fg"
                >
                  {module.title}
                </Link>
              </h3>
              <p>
                {module.summary}{' '}
                <span className="whitespace-nowrap">
                  {count} {count === 1 ? 'lesson' : 'lessons'}.
                </span>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
