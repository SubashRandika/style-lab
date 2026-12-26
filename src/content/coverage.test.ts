import { format } from 'prettier'
import { expect, test } from 'vitest'
import { coverageReport } from './coverage'

test('the coverage tracker matches the registry and lessons', async () => {
  const report = await format(coverageReport(), { parser: 'markdown' })
  await expect(report).toMatchFileSnapshot('../../docs/CSS_COVERAGE_TRACKER.md')
})
