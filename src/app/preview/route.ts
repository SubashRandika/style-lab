import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// The page inside every preview frame. Built once; it holds no learner content.
export const dynamic = 'force-static'

export function GET() {
  const bridge = readFileSync(join(process.cwd(), 'src/engines/preview/bridge.js'), 'utf8')
  const hash = createHash('sha256').update(bridge).digest('base64')
  const policy = [
    "default-src 'none'",
    // The hash allows this one script and nothing else, whatever ends up in the page.
    `script-src 'sha256-${hash}'`,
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
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Preview</title><script>${bridge}</script></head><body></body></html>`,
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
