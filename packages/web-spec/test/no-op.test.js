import { execFile } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { promisify } from 'node:util'
import { describe, expect, it } from 'vitest'
import { examplesOf, parse, root, specFiles } from '../scripts/lib.js'

const require = createRequire(import.meta.url)
const vitest = join(dirname(require.resolve('vitest/package.json')), 'vitest.mjs')

/** What the runner made of the spec, with a library that does nothing: the examples that failed, by file. */
async function run() {
  const dir = mkdtempSync(join(tmpdir(), 'web-spec-no-op-'))
  const output = join(dir, 'results.json')
  // It's expected to exit with an error, because examples fail. The results are what matters.
  const failure = await promisify(execFile)(process.execPath, [
    vitest, '--run', '--config', 'test/no-op/no-op.config.js', '--reporter=json', `--outputFile=${output}`,
  ], { cwd: root, maxBuffer: 1024 * 1024 * 64 }).then(() => null, (e) => e)
  if (!existsSync(output)) throw new Error(`The spec didn't run: ${failure?.stderr}`)
  const results = JSON.parse(readFileSync(output, 'utf8'))
  rmSync(dir, { recursive: true })
  return results.testResults.flatMap((file) => file.assertionResults
    .filter((test) => test.status === 'failed')
    .map((test) => `${relative(root, file.name)}: ${test.title.replace(/^Example: /, '').replace(/ \(@.*\)$/, '')}`)
  ).sort()
}

/** The examples the entries say should fail, read without the runner. */
const taggedFails = () => specFiles().flatMap((file) => examplesOf(parse(readFileSync(file, 'utf8')))
  .filter(({ tags }) => tags.includes('@fails'))
  .map(({ scenario }) => `${relative(root, file)}: ${scenario.name}`)
).sort()

describe('a library that does nothing', () => {
  // This shows that the lint and the runner agree on which examples are expected to fail, and that those
  // are what stops a library that does nothing. It can't show that any one step is well tested.
  it('fails exactly the @fails examples', async () => {
    const expected = taggedFails()
    expect(expected.length).toBeGreaterThan(100)
    expect(await run()).toEqual(expected)
  }, 120000)
})
