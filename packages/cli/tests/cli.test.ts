import { expect, test, describe, afterAll } from 'vitest'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// Runs the built command, so `pnpm build` first, as CI does: `quickpickle`, the quickpickle package's
// command, which runs this package. (gherkinspec's own commands are
// specified in packages/gherkinspec/spec.) Each run starts Node, which is slow when every package's
// tests run at once.
describe('the quickpickle command', { timeout: 30000 }, () => {

  const quickpickle = join(__dirname, '../../main/bin/quickpickle.js')
  const spec = join(__dirname, 'tmp')
  const run = (command:string, ...args:string[]) => {
    try { return { code: 0, out: execFileSync('node', [command, ...args], { cwd: spec, encoding: 'utf8', stdio: 'pipe' }) } }
    catch (e:any) { return { code: e.status, out: `${e.stdout}${e.stderr}` } }
  }
  rmSync(spec, { recursive: true, force: true })
  mkdirSync(join(spec, 'features'), { recursive: true })
  writeFileSync(join(spec, '_gherkinspec.yml'), 'layers: [{ name: api, group: behavior }]\nsubjects: [Thing]\n')
  writeFileSync(join(spec, 'features/thing.feature'), 'Feature: Thing: Basics\n\n  @api\n  Scenario: Doing it\n    Given a step\n')
  afterAll(() => rmSync(spec, { recursive: true, force: true }))

  test('quickpickle spec … runs gherkinspec\'s commands, as its own', () => {
    expect(run(quickpickle, 'spec', 'index', '--check')).toEqual({ code: 1, out: 'README.md is out of date: run quickpickle spec index\n' })
    expect(run(quickpickle, 'spec', 'index').out).toBe('Wrote README.md\n')
    expect(readFileSync(join(spec, 'README.md'), 'utf8')).toContain('- Doing it')
    expect(run(quickpickle, 'spec', 'index', '--check')).toEqual({ code: 0, out: 'README.md is up to date\n' })
    expect(run(quickpickle, 'spec', '--help').out).toContain('$ quickpickle spec <command> [options]')
  })

  test('--help and --version', () => {
    expect(run(quickpickle, '--help').out).toContain('spec [...command]')
    const version = JSON.parse(readFileSync(join(__dirname, '../package.json'), 'utf8')).version
    expect(run(quickpickle, '--version').out).toContain(`quickpickle/${version}`)
  })

})
