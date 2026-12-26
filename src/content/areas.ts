/** The main destinations. Lab, Studios and Practice each open an overview until their tools exist. */
export const areas = {
  lab: {
    path: '/lab',
    title: 'Lab',
    summary: 'Experiment freely with any CSS property, without a lesson around it.',
    tools: [
      {
        title: 'Property Lab',
        summary: 'Change any property on a real component and see what the browser does.',
      },
      {
        title: 'Saved experiments',
        summary: 'Come back to what you made. Everything stays in your browser.',
      },
    ],
  },
  studios: {
    path: '/studios',
    title: 'Studios',
    summary: 'Larger tools for looking closely at one part of CSS.',
    tools: [
      {
        title: 'Real-World Studio',
        summary: 'Take apart navigation bars, product cards, dashboards and more.',
      },
      {
        title: 'Comparison Arena',
        summary: 'Put two approaches side by side under equal conditions.',
      },
      { title: 'CSS X-Ray', summary: 'See axes, tracks, containing blocks and stacking contexts.' },
      { title: 'Responsive Universe', summary: 'Resize, rotate and stress-test a layout.' },
      {
        title: 'Motion Studio',
        summary: 'Build transitions and keyframe animations on a timeline.',
      },
    ],
  },
  practice: {
    path: '/practice',
    title: 'Practice',
    summary: 'Use what you have learned on real problems.',
    tools: [
      { title: 'CSS Detective', summary: 'Find out why an interface is broken, then fix it.' },
      { title: 'Build Studio', summary: 'Recreate a design step by step.' },
      { title: 'Recipes', summary: 'Reliable solutions for common tasks, with their limits.' },
    ],
  },
} as const

export type AreaId = keyof typeof areas

export const navigation = [
  { path: '/', title: 'Learn' },
  ...Object.values(areas).map(({ path, title }) => ({ path, title })),
]
