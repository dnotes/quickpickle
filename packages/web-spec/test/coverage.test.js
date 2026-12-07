import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkCoverage, coversOf, readDecisions, renderCoverage, root, universe } from '../scripts/lib.js'

const groups = { role: { title: 'Roles', keys: ['role:button', 'role:alert'] } }
const entry = { covers: new Set(['role:button']), examples: 1 }
const check = (decisions, entries = new Map([['nouns/button', entry]])) => checkCoverage({ groups, decisions, entries })
const planned = { status: 'planned', entry: 'nouns/alert' }

describe('the spec', () => {
  it('has a decision for every item, and every decision holds up', () => {
    expect(checkCoverage()).toEqual([])
  })
  it('has an up-to-date report', () => {
    expect(readFileSync(join(root, 'COVERAGE.md'), 'utf8')).toBe(renderCoverage())
  })
  it('has the sources it says it has', () => {
    const counts = Object.fromEntries(Object.entries(universe()).map(([k, g]) => [k, g.keys.length]))
    expect(counts.role).toBeGreaterThan(50)
    expect(counts.event).toBeGreaterThan(100)
    expect(counts.element).toBeGreaterThan(100)
    expect(counts.pattern).toBeGreaterThan(20)
  })
  it('asks for a decision on every grammar word, so a new word has to be considered', () => {
    const { property, verb, word } = universe()
    expect(property.keys).toContain('property:pressed')
    expect(verb.keys).toEqual(expect.arrayContaining(['verb:click', 'verb:drag', 'verb:drop', 'verb:enter', 'verb:choose', 'verb:see']))
    expect(word.keys).toEqual(expect.arrayContaining(['word:iframe', 'word:offline', 'word:GET']))
    expect(word.keys).not.toContain('word:should')
    expect(verb.keys).toContain('verb:cut')
    expect(word.keys).toEqual(expect.arrayContaining(['word:image', 'word:beforeunload']))
  })
  it('never lets a decision mention an issue without a number', () => {
    for (const d of Object.values(readDecisions())) if (d.issue) expect(d.issue).toMatch(/^#\d+$/)
  })
})

describe('the check', () => {
  const button = { status: 'covered', entry: 'nouns/button' }
  it('accepts a complete set of decisions', () => {
    expect(check({ 'role:button': button, 'role:alert': planned })).toEqual([])
  })
  it('finds an item with no decision', () => {
    expect(check({ 'role:button': button }).join()).toContain('role:alert has no decision')
  })
  it('finds a decision for something no longer in the sources', () => {
    expect(check({ 'role:button': button, 'role:alert': planned, 'role:gone': planned }).join()).toContain("isn't in any source")
  })
  it('finds a covering entry that does not exist', () => {
    expect(check({ 'role:button': { status: 'covered', entry: 'nouns/nope' }, 'role:alert': planned }).join()).toContain("doesn't exist")
  })
  it('finds a covering entry that does not list the item', () => {
    expect(check({ 'role:button': button, 'role:alert': { status: 'covered', entry: 'nouns/button' } }).join()).toContain("doesn't list it")
  })
  it('finds a covering entry with no examples', () => {
    const empty = new Map([['nouns/button', { ...entry, examples: 0 }]])
    expect(check({ 'role:button': button, 'role:alert': planned }, empty).join()).toContain('no examples')
  })
  it('finds a plan that has already happened', () => {
    expect(check({ 'role:button': { status: 'planned', entry: 'nouns/button' }, 'role:alert': planned }).join()).toContain('Mark it covered')
  })
  it('requires later items to name an issue', () => {
    expect(check({ 'role:button': button, 'role:alert': { status: 'later' } }).join()).toContain('name an issue')
  })
  it('requires excluded items to say why', () => {
    expect(check({ 'role:button': button, 'role:alert': { status: 'excluded' } }).join()).toContain("say why")
  })
  it('rejects an unknown status', () => {
    expect(check({ 'role:button': button, 'role:alert': { status: 'maybe' } }).join()).toContain('unknown status')
  })
  it('finds an entry listing something not in the sources', () => {
    const wrong = new Map([['nouns/button', { covers: new Set(['role:button', 'role:buton']), examples: 1 }]])
    expect(check({ 'role:button': button, 'role:alert': planned }, wrong).join()).toContain('role:buton')
  })
})

describe('what an entry covers', () => {
  const source = (lines) => `# Feature: X\n\nA definition.\n\n${lines}\n\n## Rule: y\n\n- **ARIA role:** \`ignored\`\n`
  it('reads roles, states, events and patterns', () => {
    const covers = coversOf(source('- **ARIA role:** `button`\n- **ARIA state:** `aria-disabled`\n- **DOM events:** `click`, `dblclick`\n- **Pattern:** `tabs`'))
    expect([...covers]).toEqual(['role:button', 'aria:aria-disabled', 'event:click', 'event:dblclick', 'pattern:tabs'])
  })
  it('reads elements from their markup', () => {
    expect([...coversOf(source('- **HTML:** `<button>`, `<input type="submit">`'))]).toEqual(['element:button', 'element:input'])
  })
  it('reads words as any kind of word', () => {
    expect(coversOf(source('- **Words:** `click`')).has('verb:click')).toBe(true)
  })
  it('ignores lines it does not recognise, and anything after the first heading', () => {
    expect([...coversOf(source('- **Sources:** `x`'))]).toEqual([])
  })
})
