import type { NextConfig } from 'next'

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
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
