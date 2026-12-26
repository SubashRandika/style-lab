// Fails when a page downloads more JavaScript than its budget. Run after `npm run build`.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

const READING = 170
const WORKSPACE = 260
const isWorkspace = (route) => route === '/design-system' || route.startsWith('/learn/')

const root = '.next/server/app'
const pages = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
  .map((entry) => join(entry.parentPath, entry.name))
if (pages.length === 0) throw new Error('No built pages found. Run "npm run build" first.')

let failed = false
for (const page of pages) {
  const route =
    '/' +
    relative(root, page)
      .split(sep)
      .join('/')
      .replace(/\.html$/, '')
  const tags = readFileSync(page, 'utf8').matchAll(/<script[^>]*src="([^"?]+\.js)[^"]*"[^>]*>/g)
  const files = new Set([...tags].filter(([tag]) => !/nomodule/i.test(tag)).map(([, src]) => src))
  if (files.size === 0)
    throw new Error(`${route}: no scripts found. The check no longer matches Next's output.`)
  const bytes = [...files].reduce(
    (sum, src) => sum + gzipSync(readFileSync(join('.next', src.replace('/_next/', '')))).length,
    0,
  )
  const size = bytes / 1024
  const budget = isWorkspace(route) ? WORKSPACE : READING
  if (size > budget) failed = true
  console.log(
    `${size > budget ? 'OVER' : 'ok  '} ${route}: ${size.toFixed(1)} KB of ${budget} KB gzip`,
  )
}
process.exit(failed ? 1 : 0)
