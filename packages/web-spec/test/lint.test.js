import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkPatterns, lint, loadGrammar, readPatterns, renderGlossary, specFiles, root } from '../scripts/lib.js'

const grammar = loadGrammar()
const page = '* Given the page contains:\n\n  ```html\n  <button>Save</button>\n  ```\n'
const entry = (body, description = 'A definition.') => `# Feature: Button\n\n${description}\n\n${body}`
const example = (body) => entry(`## Example: one\n\n${body}`)
const messages = (source) => lint(source, grammar).map((e) => e.message)
const good = `${page}\n* Then the "Save" button should be visible\n`

describe('the spec', () => {
  it('has no lint problems', () => {
    const errors = specFiles().flatMap((file) => lint(readFileSync(file, 'utf8'), grammar, file))
    expect(errors).toEqual([])
  })
  it('shows every pattern working, and every assertion failing', () => {
    expect(checkPatterns(specFiles().map((file) => readFileSync(file, 'utf8')), grammar)).toEqual([])
  })
  it('has an up-to-date glossary', () => {
    expect(readFileSync(join(root, 'GLOSSARY.md'), 'utf8')).toBe(renderGlossary())
  })
})

describe('the grammar', () => {
  it('finds patterns only in gherkin blocks', () => {
    expect(readPatterns('```gherkin\nI one\nI two\n```\n\n```\nI three\n```\n')).toEqual(['I one', 'I two'])
  })
  it('compiles every pattern, with no duplicates', () => {
    expect(grammar.patterns.length).toBeGreaterThan(100)
    expect(new Set(grammar.patterns).size).toBe(grammar.patterns.length)
  })
  it.each([
    ['a "Saved" alert should be on the page'],
    ['I should see a "Saved" alert'],
    ['I switch to the "Docs" browser tab'],
    ['I switch to the last browser tab'],
    ['the "note.txt" file should have been downloaded'],
    ['I ControlOrMeta-Shift-double-right-click the "Item" row'],
    ['the "Save" button SHOULD NOT be disabled'],
    ['the "Intro" video should be playing'],
    ['the "Logo" image should be visible'],
    ['the "Logo" img should be visible'],
    ['I cut the selection'],
    ['the browser beforeunload should be open'],
    ['I accept the browser beforeunload'],
    ['the "FAQ" accordion should not exist'],
    ['the user should see "x"'],
    ['the admin should see "x"'],
  ])('allows: %s', (sentence) => {
    expect(grammar.matches(sentence).length).toBe(1)
  })
  it.each([
    ['I switch to the new browser tab'],
    ['I switch to the browser tab "Docs"'],
    ['the file "note.txt" should have been downloaded'],
    ['the "Save" button SHOULD not be disabled'],
    ['the alert should contain "Saved"'],
    ['the "Save" button should be purple'],
    ['admin should see "x"'],
    ['the Alice should see "x"'],
    ['the I should see "x"'],
    ['user should see "x"'],
  ])('rejects: %s', (sentence) => {
    expect(grammar.matches(sentence)).toEqual([])
  })
  it('settles the metatag overlap by priority, and nothing else overlaps', () => {
    expect(grammar.matches('the "description" metatag should contain "x"')).toHaveLength(2)
  })
})

describe('the lint', () => {
  it('accepts a good entry', () => {
    expect(messages(example(good))).toEqual([])
  })

  it('requires the Feature heading on the first line', () => {
    expect(messages(`# Glossary\n\n${example(good)}`).join()).toContain('first line')
  })
  it('allows one Feature per file', () => {
    expect(messages(`${example(good)}\n# Feature: Other\n\n## Example: two\n\n${good}`).join()).toContain('one Feature')
  })
  it('requires a definition', () => {
    expect(messages(entry(`## Example: one\n\n${good}`, '')).join()).toContain('definition')
  })
  it('requires the definition to be a sentence, not a list', () => {
    expect(messages(entry(`## Example: one\n\n${good}`, '- **ARIA role:** `button`')).join()).toContain('definition')
  })
  it('requires an example', () => {
    expect(messages(entry('')).join()).toContain('at least one example')
  })
  it('names files after their Feature', () => {
    const errors = lint(example(good), grammar, 'spec/nouns/link.feature.md')
    expect(errors[0].message).toContain('button.feature.md')
  })

  it('catches a misspelled keyword', () => {
    const errors = messages(example(`${page}\n* Thenn the "Save" button should be visible\n\n* Then the "Save" button should be visible\n`))
    expect(errors.join()).toContain('no valid keyword')
  })
  it('catches a step with no keyword', () => {
    expect(messages(example(`${page}\n* the "Save" button should be visible\n`)).join()).toContain('no valid keyword')
  })
  it('catches an example with no steps', () => {
    expect(messages(example('Only some prose.\n')).join()).toContain('no steps')
  })
  it('catches an example with no Then', () => {
    expect(messages(example(`${page}\n* When I click the "Save" button\n`)).join()).toContain('no Then')
  })
  it('allows an expected failure with no Then', () => {
    const passes = `## Example: passes\n\n${page}\n* When I click the "Save" button\n* Then the title should be "x"\n`
    const fails = `\`@fails\`\n## Example: fails\n\n${page}\n* When I click the "Save" button\n`
    expect(messages(entry(`${passes}\n${fails}`))).toEqual([])
  })
  it('counts And after Then as an outcome', () => {
    expect(messages(example(`${good}\n* And the "Save" button should be enabled\n`))).toEqual([])
  })
  it('catches a code fence that attaches to a step', () => {
    const source = example(`${good}\nHow it looks:\n\n\`\`\`html\n<p>x</p>\n\`\`\`\n`)
    expect(messages(source).join()).toContain('attaches to the step')
  })
  it('allows ~~~ fences for illustrations', () => {
    expect(messages(example(`${good}\nHow it looks:\n\n~~~html\n<p>x</p>\n~~~\n`))).toEqual([])
  })
  it('ignores bullets inside a test page', () => {
    const list = '* Given the page contains:\n\n  ```html\n  - not a bullet\n  ```\n'
    expect(messages(example(`${list}\n* Then the "Save" button should be visible\n`))).toEqual([])
  })
  it('allows bullets in definitions', () => {
    expect(messages(entry(`## Example: one\n\n${good}`, 'A definition.\n\n- **ARIA role:** `button`'))).toEqual([])
  })
  it('catches tags without backticks', () => {
    expect(messages(entry(`@noun\n## Example: one\n\n${good}`)).join()).toContain('backticks')
  })
  it('catches sentences that are not in the grammar', () => {
    expect(messages(example(`${page}\n* Then the "Save" button should be purple\n`)).join()).toContain("isn't in the grammar")
  })
  it('catches a prose bullet starting with a keyword, as a sentence not in the grammar', () => {
    expect(messages(example(`${good}\n* When disabled, it ignores clicks\n`)).join()).toContain("isn't in the grammar")
  })

  it('requires a passing twin for an expected failure', () => {
    const source = entry(`\`@fails\`\n## Example: one\n\n${page}\n* Then the "Save" button should be disabled\n`)
    expect(messages(source).join()).toContain('wrong reason')
  })
  it('accepts a twin with the same pattern but different words', () => {
    const passes = `## Example: passes\n\n${page}\n* Then the "Save" button should be visible\n`
    const fails = `\`@fails\`\n## Example: fails\n\n${page}\n* Then the "Save" butn should be visible\n`
    expect(messages(entry(`${passes}\n${fails}`))).toEqual([])
  })
  it('accepts an expected failure with a passing twin', () => {
    const passes = `## Example: passes\n\n${page.replace('<button>', '<button disabled>')}\n* Then the "Save" button should be disabled\n`
    const fails = `\`@fails\`\n## Example: fails\n\n${page}\n* Then the "Save" button should be disabled\n`
    expect(messages(entry(`${passes}\n${fails}`))).toEqual([])
  })
})

describe('the check of the whole spec', () => {
  const patterns = ['I click {string}', 'the title {should} be {string}', 'the page contains:']
  const small = loadGrammar({ patterns })
  const start = '* Given the page contains:\n\n  ```html\n  <p>x</p>\n  ```\n\n'
  const passes = (steps) => `### Example: passes\n\n${start}${steps}\n\n`
  const fails = (steps) => `\`@fails\`\n### Example: fails\n\n${start}${steps}\n\n`
  const check = (...bodies) => checkPatterns(bodies.map((body) => entry(body)), small)
  const unused = (pattern) => expect.stringContaining(`No ordinary example uses "${pattern}"`)
  const unfailed = (pattern) => expect.stringContaining(`No @fails example ends with "${pattern}"`)

  const both = fails('* Then the title should be "y"') + fails('* Then the title should not be "x"')
  it('accepts a pattern that works, and an assertion that also fails both ways', () => {
    expect(check(passes('* When I click "x"\n* Then the title should be "x"') + both)).toEqual([])
  })
  it('catches an assertion that only fails when it should', () => {
    expect(check(passes('* When I click "x"\n* Then the title should be "x"') + fails('* Then the title should be "y"'))).toEqual([expect.stringContaining('saying "should not"')])
  })
  it('catches an assertion that only fails when it should not', () => {
    expect(check(passes('* When I click "x"\n* Then the title should be "x"') + fails('* Then the title should not be "x"'))).toEqual([expect.stringContaining('saying "should"')])
  })
  it('checks each property both ways', () => {
    const withProperties = loadGrammar({ patterns: ['the title {should} be {elementProperty}', 'the page contains:'], types: { should: { regexp: 'should not|should' }, elementProperty: { values: ['open', 'closed'] } } })
    const source = entry(passes('* Then the title should be open') + fails('* Then the title should be closed') + fails('* Then the title should not be open'))
    expect(checkPatterns([source], withProperties).sort()).toEqual([
      expect.stringContaining('should be open'),
      expect.stringContaining('should not be closed'),
    ])
  })
  it('catches a pattern no example uses', () => {
    expect(check(passes('* Then the title should be "x"') + both)).toEqual([unused('I click {string}')])
  })
  it('does not count a @fails example as showing a pattern works', () => {
    expect(check(passes('* Then the title should be "x"') + both + fails('* Then the title should be "y"\n* And I click "x"'))).toContainEqual(unused('I click {string}'))
  })
  it('catches an assertion that is never shown failing', () => {
    expect(check(passes('* When I click "x"\n* Then the title should be "x"'))).toContainEqual(unfailed('the title {should} be {string}'))
  })
  it('only counts the last step of a @fails example, the one expected to fail', () => {
    expect(check(
      passes('* When I click "x"\n* Then the title should be "x"') + fails('* Then the title should be "y"\n* And I click "x"'),
    )).toContainEqual(unfailed('the title {should} be {string}'))
  })
  it('skips a step answering a dialog, which comes after the step expected to fail', () => {
    const dialogs = loadGrammar({ patterns: [...patterns, 'I accept the browser alert'] })
    const source = entry(passes('* When I click "x"\n* And I accept the browser alert\n* Then the title should be "x"') + fails('* Then the title should be "y"\n* When I accept the browser alert') + fails('* Then the title should not be "x"\n* When I accept the browser alert'))
    expect(checkPatterns([source], dialogs)).toEqual([])
  })
  it('requires a step naming an actor to be shown with another actor', () => {
    const browsers = loadGrammar({ patterns: ['{actor} click(s) {string}', 'the page contains:'] })
    expect(checkPatterns([entry(passes('* When I click "x"'))], browsers)).toEqual([expect.stringContaining('naming another actor')])
    expect(checkPatterns([entry(passes('* When I click "x"\n* And Bob clicks "x"'))], browsers)).toEqual([])
  })
  it('does not require an action to be shown failing', () => {
    expect(check(passes('* When I click "x"\n* Then the title should be "x"') + both)).not.toContainEqual(unfailed('I click {string}'))
  })
  it('looks across every entry', () => {
    expect(check(passes('* When I click "x"\n* Then the title should be "x"'), both)).toEqual([])
  })
})
