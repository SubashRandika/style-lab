import next from 'eslint-config-next/core-web-vitals'
import typescript from 'eslint-config-next/typescript'

const noImport = (group, message) => ({
  'no-restricted-imports': ['error', { patterns: [{ group, message }] }],
})

const config = [
  {
    ignores: [
      '.next/**',
      'coverage/**',
      'docs/**',
      'test-results/**',
      'playwright-report/**',
      'next-env.d.ts',
    ],
  },
  ...next,
  ...typescript,
  {
    files: ['src/**/*.{ts,tsx}'],
    // Example pages are learner content with colours of their own.
    ignores: [
      'src/content/{scenes,experiments,lessons,components,comparisons,examples,responsive,motion}/**',
      'src/content/pictures.ts',
      '**/*.test.ts',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'Literal[value=/#[0-9a-f]{3,8}\\b/i], TemplateElement[value.raw=/#[0-9a-f]{3,8}\\b/i]',
          message: 'Use a colour token from src/styles/tokens.css.',
        },
      ],
    },
  },
  {
    files: ['src/components/**'],
    rules: noImport(
      ['@/features/*', '@/app/*'],
      'Shared components must not depend on features or routes.',
    ),
  },
  {
    files: ['src/engines/**'],
    rules: noImport(
      ['react', 'react-dom', '@/components/*', '@/content/*', '@/features/*', '@/app/*'],
      'Engines know nothing about React, content or screens.',
    ),
  },
  {
    files: ['src/features/**'],
    rules: noImport(['@/app/*'], 'Features must not depend on routes.'),
  },
]

export default config
