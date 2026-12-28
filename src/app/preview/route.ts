import { createHash } from 'node:crypto'
import { bridge, lens } from '@/engines/preview/scripts'

// The page inside every preview frame. Built once; it holds no learner content.
export const dynamic = 'force-static'

export function GET() {
  const script = bridge()
  const hashes = [script, lens()].map(
    (code) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`,
  )
  const policy = [
    "default-src 'none'",
    // The hashes allow our two scripts and nothing else, whatever ends up in the page. The second one
    // is not in the page. It arrives when a view needs it.
    `script-src ${hashes.join(' ')}`,
    "style-src 'unsafe-inline'",
    'img-src data: blob:',
    'font-src data: blob:',
    "form-action 'none'",
    "base-uri 'none'",
    "frame-ancestors 'self'",
    // The iframe says the same. This also covers opening the address directly.
    'sandbox allow-scripts',
  ].join('; ')
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Preview</title><script>${script}</script></head><body></body></html>`,
    {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': policy,
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      },
    },
  )
}
