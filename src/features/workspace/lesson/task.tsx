'use client'

import { Circle, CircleCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Lesson } from '@/content/lessons'
import { checkGoal, goalText } from '@/engines/diagnostics/goals'
import { useBench, useExperiment } from '../context'
import { Section } from '../section'

/** A running practice task. It measures the page, so every solution that works is accepted. */
export function Task({ task, css, goals, hint }: NonNullable<Lesson['practice']>) {
  const { store, practice } = useBench()
  const measurement = useExperiment((state) => state.measurement)
  const results = measurement?.target ? goals.map((goal) => checkGoal(goal, measurement)) : []
  const done = results.length > 0 && results.every(({ met }) => met)
  return (
    <Section title="Your task" arrive>
      <div className="flex flex-col items-start gap-3">
        <p>{task}</p>
        <ul className="flex flex-col gap-2">
          {results.map(({ met, now }, index) => (
            <li key={index} className="flex items-start gap-2">
              {met ? (
                <CircleCheck size={16} aria-hidden className="mt-0.5 shrink-0 text-success" />
              ) : (
                <Circle size={16} aria-hidden className="mt-0.5 shrink-0 text-fg-2" />
              )}
              <span>
                <span className="sr-only">{met ? 'Done: ' : 'Not yet: '}</span>
                {goalText(goals[index]!)}. Now <span className="font-mono text-measure">{now}</span>
              </span>
            </li>
          ))}
        </ul>
        <p role="status" className="text-success">
          {done && 'Solved. The page measures what the design asks for.'}
        </p>
        <details>
          <summary className="cursor-pointer pointer-coarse:min-h-11">Show a hint</summary>
          <p className="text-fg-2">{hint}</p>
        </details>
        <div className="flex flex-wrap gap-2">
          <Button onPress={() => store.getState().edit({ css })}>Start again</Button>
          <Button onPress={practice.stop}>Close the task</Button>
        </div>
      </div>
    </Section>
  )
}
