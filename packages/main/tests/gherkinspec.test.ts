import { expect, test, describe } from 'vitest'
import { join } from 'node:path'
import { renderGherkin } from '../src/render'
import { parseSpecConfig } from 'gherkinspec/config'
import { quickpickle, resolveQuickPickleConfig } from '../src'

// The rest of GherkinSpec is gherkinspec's (packages/gherkinspec/spec).

const spec = parseSpecConfig(`
layers:
  - { name: api, group: behavior, description: the API }
  - { name: desktop, group: interaction }
  - { name: mobile, group: interaction }
  - { name: keyboard, group: interaction }
subjects: [Thing]
`)

describe('layers', () => {

  test('are exploded together, as a group added to the others', () => {
    const config = resolveQuickPickleConfig({}, { explodeTags: [['light', 'dark', 'keyboard']] }, spec)
    expect(config.explodeTags).toEqual([['@light', '@dark', '@keyboard'], ['@api', '@desktop', '@mobile', '@keyboard']])
  })

  test('a scenario runs once for each of its layers', () => {
    const config = resolveQuickPickleConfig({}, {}, spec)
    const js = renderGherkin('Feature: F\n  @api @desktop\n  Scenario: S\n    Given a step\n', config)
    expect(js).toContain("'Scenario: S (@api)'")
    expect(js).toContain("'Scenario: S (@desktop)'")
  })

  test('a layer in another group too runs without that group\'s other tags', () => {
    const config = resolveQuickPickleConfig({}, { explodeTags: [['light', 'dark', 'keyboard']] }, spec)
    const js = renderGherkin('Feature: F\n  @desktop @keyboard @dark @light\n  Scenario: S\n    Given a step\n', config)
    expect(js.match(/'Scenario: S \([^)]*\)'/g)).toEqual([
      "'Scenario: S (@light @desktop)'",
      "'Scenario: S (@dark @desktop)'",
      "'Scenario: S (@keyboard)'",
    ])
  })

  test('a scenario with no layer runs once (quickpickle spec index --check reports it)', () => {
    const config = resolveQuickPickleConfig({}, {}, spec)
    expect(renderGherkin('Feature: F\n  Scenario: S\n    Given a step\n', config)).toContain("'Scenario: S'")
  })

  test('come from the file the plugin\'s spec setting names', async () => {
    const plugin:any = quickpickle({ gherkinspec: 'gherkinspec/_gherkinspec.yml' })
    await plugin.configResolved({ root: join(__dirname) })
    const js = await plugin.transform('Feature: F\n  @api @desktop\n  Scenario: S\n    Given a step\n', 'x.feature')
    expect(js).toContain("'Scenario: S (@api)'")
    expect(js).toContain("'Scenario: S (@desktop)'")
  })

  test('a missing spec file is an error', async () => {
    const plugin:any = quickpickle({ gherkinspec: 'nothing.yml' })
    await expect(plugin.configResolved({ root: __dirname })).rejects.toThrow('nothing.yml not found')
  })

})

test('QuickPickle\'s config is JSON', () => {
  const config = resolveQuickPickleConfig({ root: '/x' }, { gherkinspec: 'doc/spec/_gherkinspec.yml', explodeTags: [['a', 'b']] }, spec)
  expect(JSON.parse(JSON.stringify(config))).toEqual(config)
})
