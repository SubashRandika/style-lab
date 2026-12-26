export type Mode = 'explorer' | 'experimenter' | 'engineer'

export const modes = [
  {
    value: 'explorer',
    label: 'Explorer',
    description: 'New to CSS. Plain explanations, a few recommended values, and code tucked away.',
  },
  {
    value: 'experimenter',
    label: 'Experimenter',
    description:
      'You know the basics. Every value, how properties affect each other, and the code.',
  },
  {
    value: 'engineer',
    label: 'Engineer',
    description: 'You want the details. Everything above, plus syntax and specification facts.',
  },
] as const satisfies readonly { value: Mode; label: string; description: string }[]
