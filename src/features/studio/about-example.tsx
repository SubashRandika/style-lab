'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import type { Example } from '@/content/examples/schema'
import { useExperiment, usePick } from '@/features/workspace/context'
import { Section } from '@/features/workspace/section'
import { isChanged } from '@/features/workspace/history-buttons'

export type About = Pick<Example, 'title' | 'answer' | 'tries'> & {
  related: { name: string; code: boolean; path: string }[]
}

/** The question of an example, what to do to find out, and then the answer. */
export function AboutExample({ title, answer, tries, related }: About) {
  const pick = usePick()
  const elements = useExperiment((state) => state.measurement!.elements)
  const changed = useExperiment(isChanged)
  const find = (on: string) =>
    elements.find(({ className }) => className.split(/\s+/).includes(on.slice(1)))
  return (
    <>
      <Section title={title}>
        <ol className="flex list-decimal flex-col gap-3 pl-6 text-lesson marker:text-fg-2">
          {tries.map(({ text, on }) => {
            const element = on && find(on)
            return (
              <li key={text}>
                <p className="mb-1">{text}</p>
                {element && (
                  <Button onPress={() => pick(element.path)}>
                    <span>
                      Select <span className="font-mono">{on}</span>
                    </span>
                  </Button>
                )}
              </li>
            )
          })}
        </ol>
      </Section>
      <Section title="The answer">
        {changed && <p className="mb-2">This is about the example as it starts.</p>}
        <p className="text-lesson">{answer}</p>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
          {related.map(({ name, code, path }) => (
            <Link
              key={path}
              href={path}
              prefetch={false}
              className={`${code ? 'font-mono' : ''} inline-block py-0.5 text-fg underline underline-offset-4`}
            >
              {name}
            </Link>
          ))}
        </p>
      </Section>
    </>
  )
}
