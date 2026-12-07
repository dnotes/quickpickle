import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { lint, loadGrammar, readPatterns, renderGlossary, specFiles, root } from '../scripts/lib.js'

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
