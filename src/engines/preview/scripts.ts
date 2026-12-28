import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * The two files that may run in a preview frame. Read when the pages are built, and sent without
 * their comments, types and indentation, which are a third of them. So a line of code in them never
 * starts with two slashes, and no text in them runs over several lines.
 */
const read = (name: string) =>
  readFileSync(join(process.cwd(), 'src/engines/preview', name), 'utf8')
    .replace(/\/\*\*[\s\S]*?\*\/ ?/g, '')
    .replace(/^\s*\/\/.*\n/gm, '')
    .replace(/^\s+/gm, '')

export const bridge = () => read('bridge.js')
export const lens = () => read('lens.js')
