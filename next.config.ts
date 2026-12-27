import type { NextConfig } from 'next'

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      '**/intlStrings.mjs': { loaders: ['./scripts/build/english-only.cjs'], as: '*.js' },
      '**/monaco-editor/esm/vs/internal/common/workers.js': {
        loaders: ['./scripts/build/monaco-parts.cjs'],
        as: '*.js',
      },
    },
  },
  headers: async () => [
    {
      // Every page except /preview, which sends its own, stricter policy.
      source: '/((?!preview$).*)',
      headers: [
        {
          key: 'Content-Security-Policy',
          // frame-src stops a preview from leaving for another site.
          value:
            "frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
        },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    },
  ],
}

export default config
