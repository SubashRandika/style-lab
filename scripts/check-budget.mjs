// Fails when a page downloads more JavaScript than its budget. Run after `npm run build`.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

const READING = 170
const WORKSPACE = 260
/** The script inside the preview frame, with everything it draws. */
const BRIDGE = 20
const isWorkspace = (route) =>
  route === '/design-system' ||
  /^\/(learn\/[^/]+|lab|studios\/(components|compare))\/[^/]+$/.test(route)

const root = '.next/server/app'
const pages = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
  .map((entry) => join(entry.parentPath, entry.name))
if (pages.length === 0) throw new Error('No built pages found. Run "npm run build" first.')

let failed = false
const sizes = new Map() // chunk sizes, because hundreds of pages share the same files
const sizeOf = (src) => {
  if (!sizes.has(src))
    sizes.set(src, gzipSync(readFileSync(join('.next', src.replace('/_next/', '')))).length)
  return sizes.get(src)
}
const lines = new Map()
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
  const bytes = [...files].reduce((sum, src) => sum + sizeOf(src), 0)
  const size = bytes / 1024
  const budget = isWorkspace(route) ? WORKSPACE : READING
  if (size > budget) failed = true
  // Facts and module pages come in hundreds: report each distinct result once.
  const group = route
    .replace(/^\/reference\/.*/, '/reference/*')
    .replace(/^\/learn\/[^/]+$/, '/learn/*')
  const line = `${size > budget ? 'OVER' : 'ok  '} ${group}: ${size.toFixed(1)} KB of ${budget} KB gzip`
  lines.set(line, (lines.get(line) ?? 0) + 1)
}
const bridge = gzipSync(readFileSync('src/engines/preview/bridge.js')).length / 1024
if (bridge > BRIDGE) failed = true
lines.set(
  `${bridge > BRIDGE ? 'OVER' : 'ok  '} preview script: ${bridge.toFixed(1)} KB of ${BRIDGE} KB gzip`,
  1,
)
for (const [line, count] of lines) console.log(count > 1 ? `${line} (${count} pages)` : line)
process.exit(failed ? 1 : 0)
