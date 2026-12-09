import { expect, test, describe } from 'vitest'
import { renderGherkin } from '../src/render'
import { defaultConfig, normalizeTags } from '../src'
import fs from 'node:fs'

test('rendering the example feature file', () => {
  const featureFile = fs.readFileSync(__dirname + '/../gherkin-example/example.feature', 'utf8')
  const jsFile = fs.readFileSync(__dirname + '/../gherkin-example/example.feature.js', 'utf8')
  const testJs = renderGherkin(featureFile, {...defaultConfig, failTags: normalizeTags('fail, fails'), explodeTags: [normalizeTags('1a,1b'),normalizeTags('2a,2b')] })
  try {
    expect(jsFile).toEqual(testJs)
  }
  catch(e) {
    fs.writeFileSync(__dirname + '/../gherkin-example/example.feature.diff.js', testJs)
    throw e
  }
})

test('rendering every Examples table of a Scenario Outline, with its tags', () => {
  const js = renderGherkin(`Feature: Outline
  Scenario Outline: <word> has <n> letters
    Then "<word>" has <n> letters

    @first
    Examples:
      | word | n |
      | cat  | 3 |

    @second
    Examples:
      | word  | n |
      | horse | 5 |
`, defaultConfig)
  expect(js).toContain('"_0":"cat"')
  expect(js).toContain('"_0":"horse"')
  expect(js).toContain("['@first']")
  expect(js).toContain("['@second']")
})
