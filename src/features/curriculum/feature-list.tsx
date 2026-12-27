import Link from 'next/link'
import type { Feature, Progress } from '@/content/curriculum'
import { availabilityLabels } from '@/registry/labels'

export const progressLabels: Record<Progress, string> = {
  none: 'No lesson yet',
  note: 'Short note',
  started: 'Lesson started',
  complete: 'Lesson complete',
}

/** Names such as "Child combinator (A > B)" are words; the rest are code. */
export const nameFont = (name: string) => (name.includes(' ') ? '' : 'font-mono')

export function FeatureList({ features }: { features: Feature[] }) {
  return (
    <ul>
      {features.map((feature) => (
        <li
          key={feature.id}
          className="grid items-center gap-x-6 border-t border-line py-1.5 sm:grid-cols-[minmax(0,1fr)_13rem_7.5rem]"
        >
          <Link
            href={feature.path}
            prefetch={false}
            className={`flex min-h-8 items-center justify-self-start wrap-anywhere text-accent underline underline-offset-4 pointer-coarse:min-h-11 ${nameFont(feature.name)}`}
          >
            {feature.name}
          </Link>
          <span className="text-fg-2">{availabilityLabels[feature.availability]}</span>
          <span className={/none|note/.test(feature.progress) ? 'text-fg-2' : 'font-medium'}>
            {progressLabels[feature.progress]}
          </span>
        </li>
      ))}
    </ul>
  )
}
