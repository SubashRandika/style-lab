import type { LessonParts } from './parts'

export type StepId = 'guess' | 'try' | 'why' | 'mistakes' | 'practice'
export type SectionId =
  | 'predict'
  | 'see'
  | 'reason'
  | 'explained'
  | 'depends'
  | 'examples'
  | 'related'
  | 'comparison'
  | 'advanced'
  | 'facts'
  | 'mistakes'
  | 'practice'
  | 'remember'
  | 'components'
  | 'xray'
  | 'next'

export type Step = { id: StepId; title: string; sections: SectionId[] }

type Options = {
  /** The learner wants to guess first. */
  predict: boolean
  /** The mode shows the facts from the specification. */
  facts: boolean
  /** The property needs something else to be set. */
  depends: boolean
}

const END: SectionId[] = ['remember', 'components', 'xray', 'next']

/** The steps that a lesson has something for, and what is in each. */
export function stepsOf(
  { lesson, examples, arena, questions, components, next }: LessonParts,
  options: Options,
): Step[] {
  const has: Record<SectionId, boolean> = {
    predict: options.predict && lesson.predict !== undefined,
    see: true,
    reason: true,
    explained: lesson.explained !== undefined,
    depends: options.depends && !lesson.language,
    examples: examples.length > 0,
    related: true,
    comparison: lesson.comparison !== undefined || arena.length > 0,
    advanced: lesson.advanced !== undefined,
    facts: options.facts && (!lesson.language || lesson.facts.length > 0),
    mistakes: true,
    practice: lesson.practice !== undefined,
    remember: lesson.remember !== undefined,
    components: components.length > 0,
    xray: questions.length > 0,
    next: next !== undefined,
  }
  const steps: [StepId, string, SectionId[]][] = [
    ['guess', 'Guess', ['predict']],
    ['try', 'Try', ['see']],
    [
      'why',
      'Why',
      ['reason', 'explained', 'depends', 'examples', 'related', 'comparison', 'advanced', 'facts'],
    ],
    // The end of the lesson is in its last step.
    ['mistakes', 'Mistakes', ['mistakes', ...(has.practice ? [] : END)]],
    ['practice', 'Practice', has.practice ? ['practice', ...END] : []],
  ]
  return steps
    .map(([id, title, sections]) => ({ id, title, sections: sections.filter((one) => has[one]) }))
    .filter(({ sections }) => sections.length > 0)
    .map((step, index) => ({ ...step, title: `${index + 1}. ${step.title}` }))
}
