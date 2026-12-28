import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The two files that may run in a preview frame. Read when the pages are built. */
const read = (name: string) =>
  readFileSync(join(process.cwd(), 'src/engines/preview', name), 'utf8')

export const bridge = () => read('bridge.js')
export const lens = () => read('lens.js')
