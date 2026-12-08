// Shared by the lint, the glossary generator and the tests.
import { readFileSync, readdirSync } from 'node:fs'
import { join, basename, relative, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const Gherkin = require('@cucumber/gherkin')
const Messages = require('@cucumber/messages')
const { ExpressionFactory, ParameterTypeRegistry, ParameterType } = require('@cucumber/cucumber-expressions')

export const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const FAILS = '@fails'
const ANSWERS_DIALOG = /^I (?:accept|dismiss) the browser /

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The longest values come first, so "unchecked" can't be cut short by a shorter value. */
const toRegexp = (type) => new RegExp(
  type.regexp ?? [...type.values].sort((a, b) => b.length - a.length).map(escape).join('|')
)

/** Reads the sentence patterns: every line of every ```gherkin block in GRAMMAR.md. */
export function readPatterns(markdown = readFileSync(join(root, 'GRAMMAR.md'), 'utf8')) {
  return [...markdown.matchAll(/^```gherkin\n([\s\S]*?)^```/gm)]
    .flatMap((block) => block[1].trim().split('\n'))
}

export function loadGrammar({
  patterns = readPatterns(),
  types = JSON.parse(readFileSync(join(root, 'parameter-types.json'), 'utf8')),
} = {}) {
  const registry = new ParameterTypeRegistry()
  for (const [name, type] of Object.entries(types)) {
    registry.defineParameterType(new ParameterType(name, toRegexp(type), null, (s) => s, false, false))
  }
  const factory = new ExpressionFactory(registry)
  const expressions = patterns.map((pattern) => ({ pattern, expression: factory.createExpression(pattern) }))
  return {
    patterns,
    types,
    matches: (sentence) => expressions.filter((e) => e.expression.match(sentence)).map((e) => e.pattern),
  }
}

export function parse(source) {
  // The Markdown matcher needs a new instance per parse: see parseGherkin in packages/main/src/render.ts.
  const parser = new Gherkin.Parser(
    new Gherkin.AstBuilder(Messages.IdGenerator.uuid()),
    new Gherkin.GherkinInMarkdownTokenMatcher(),
  )
  return parser.parse(source)
}

/** Every example in a parsed document, with the Rule it belongs to and all the tags that apply to it. */
export function examplesOf(document) {
  const feature = document.feature
  if (!feature) return []
  const tagNames = (node) => (node?.tags ?? []).map((t) => t.name)
  return feature.children.flatMap((child) => {
    if (child.scenario) return [{ scenario: child.scenario, tags: [...tagNames(feature), ...tagNames(child.scenario)] }]
    if (!child.rule) return []
    return child.rule.children.filter((c) => c.scenario).map((c) => ({
      scenario: c.scenario,
      rule: child.rule,
      tags: [...tagNames(feature), ...tagNames(child.rule), ...tagNames(c.scenario)],
    }))
  })
}

/**
 * An entry's definition: its first paragraph. The Markdown parser doesn't keep description text,
 * so this reads the source. It can't be a list, because a glossary needs a sentence.
 */
export function definitionOf(source) {
  const body = source.split(/^#{2,6}\s/m)[0].split('\n').slice(1).join('\n').trim()
  const first = body.split(/\n\s*\n/)[0].replace(/\s*\n\s*/g, ' ')
  return /^[*+-]\s/.test(first) ? '' : first
}

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/**
 * Finds what the Gherkin-in-Markdown parser would accept but silently get wrong.
 * Most of these would otherwise let an example pass without testing what it appears to test.
 */
export function lint(source, grammar, file = 'entry.feature.md') {
  const errors = []
  const report = (line, message) => errors.push({ file, line, message })
  const lines = source.split('\n')

  // The parser treats the first line as the Feature's name, whatever it says.
  if (!/^# Feature: \S/.test(lines[0])) {
    report(1, 'The first line must be "# Feature: <name>".')
  }
  // The parser silently merges a second Feature into the first.
  lines.forEach((text, i) => {
    if (i > 0 && /^#\s+Feature:/.test(text)) report(i + 1, 'A file can only hold one Feature.')
    // The parser silently ignores tags without backticks.
    if (/^\s*@\S+/.test(text)) report(i + 1, 'Tags must be in backticks, or the parser ignores them.')
  })

  let document
  try {
    document = parse(source)
  } catch (e) {
    report(1, `Could not parse: ${e.message}`)
    return errors
  }
  const feature = document.feature
  if (!feature) {
    report(1, 'There is no Feature.')
    return errors
  }

  const expected = `${slug(feature.name)}.feature.md`
  if (basename(file) !== expected && file !== 'entry.feature.md') {
    report(feature.location.line, `A Feature named "${feature.name}" belongs in ${expected}.`)
  }
  if (!definitionOf(source)) {
    report(feature.location.line, 'An entry needs a definition: a sentence under its heading.')
  }

  const examples = examplesOf(document)
  if (!examples.length) report(feature.location.line, 'An entry needs at least one example.')

  // The patterns ordinary examples use, so that an expected failure can be checked for a passing twin.
  const passingPatterns = new Set(
    examples.filter((e) => !e.tags.includes(FAILS)).flatMap((e) => e.scenario.steps.flatMap((s) => grammar.matches(s.text)))
  )

  // Where each example's text ends, so that bullets can be checked inside it.
  const headings = lines.flatMap((text, i) => /^#{1,6}\s/.test(text) ? [i + 1] : [])

  for (const { scenario, tags } of examples) {
    const { steps, location, name } = scenario
    const where = location.line
    if (!steps.length) {
      report(where, `"${name}" has no steps, so it would pass without testing anything.`)
      continue
    }

    // A misspelled keyword or none at all: the parser drops the line, and the example still passes.
    const end = headings.find((line) => line > where) ?? lines.length + 1
    const stepLines = new Set(steps.map((s) => s.location.line))
    const docLines = new Set(steps.flatMap((s) => {
      if (!s.docString) return []
      const count = s.docString.content.split('\n').length + 2
      return Array.from({ length: count }, (_, i) => s.docString.location.line + i)
    }))
    for (let line = where + 1; line < end; line++) {
      if (/^\s*[*+-]\s+\S/.test(lines[line - 1]) && !stepLines.has(line) && !docLines.has(line)) {
        report(line, 'This bullet is not a step, because it has no valid keyword. It would be silently ignored.')
      }
    }

    // An example with no Then checks nothing, unless the check is that a step fails.
    let type
    const hasOutcome = steps.some((s) => {
      if (s.keywordType !== 'Conjunction') type = s.keywordType
      return type === 'Outcome'
    })
    if (!hasOutcome && !tags.includes(FAILS)) report(where, `"${name}" has no Then, so it would pass without checking anything.`)

    for (const step of steps) {
      const line = step.location.line
      // A code fence after a step attaches to that step, even with prose between them.
      if (step.docString && !step.text.endsWith(':')) {
        report(step.docString.location.line, `This code block attaches to the step "${step.text}". Illustrations need ~~~ fences.`)
      }
      if (!grammar.matches(step.text).length) {
        report(line, `This sentence isn't in the grammar: ${step.text}`)
      }
    }

    // An expected failure passes on any error, so the pattern it expects to fail must also be shown to work.
    if (tags.includes(FAILS)) {
      const last = steps.findLast((step) => !ANSWERS_DIALOG.test(step.text)) ?? steps[steps.length - 1]
      if (!grammar.matches(last.text).some((pattern) => passingPatterns.has(pattern))) {
        report(last.location.line, `No ordinary example in this file uses the pattern of "${last.text}", so @fails could pass for the wrong reason.`)
      }
    }
  }

  return errors.sort((a, b) => a.line - b.line)
}

/**
 * Checks the spec as a whole, where lint() checks one entry at a time. Every pattern has to be shown working
 * by an ordinary example. An assertion also has to be shown failing, by a @fails example ending in that step,
 * because otherwise one that always passed would pass the whole spec. That goes for each way of saying it: with
 * {should}, both `should` and `should not`, and with {elementProperty}, each value both ways.
 * A step that starts by naming a {browser} also has to be shown working in another browser.
 */
export function checkPatterns(sources, grammar) {
  const working = new Set()
  const failing = new Set()
  const failingProperties = new Set()
  const thirdPerson = new Set()
  const hasProperties = grammar.patterns.some((pattern) => pattern.includes('{elementProperty}'))
  const properties = hasProperties ? [...grammar.types.elementProperty.values].sort((a, b) => b.length - a.length) : []
  for (const source of sources) {
    for (const { scenario: { steps }, tags } of examplesOf(parse(source))) {
      const expectedToFail = tags.includes(FAILS)
      // A dialog left open fails a scenario by itself, so an example has to answer it after the step that's
      // expected to fail, or that step could pass and the example would still fail.
      const last = steps.findLastIndex((step) => !ANSWERS_DIALOG.test(step.text))
      steps.forEach((step, i) => {
        for (const pattern of grammar.matches(step.text)) {
          if (!expectedToFail) {
            working.add(pattern)
            if (!step.text.startsWith('I ')) thirdPerson.add(pattern)
          }
          else if (i === last) {
            const negative = /\bshould not\b/i.test(step.text)
            failing.add(`${pattern}|${negative}`)
            const property = properties.find((value) => step.text.endsWith(` be ${value}`))
            if (property && pattern.includes('{elementProperty}')) failingProperties.add(`${property}|${negative}`)
          }
        }
      })
    }
  }
  const unfailed = (pattern) => !failing.has(`${pattern}|false`) && !failing.has(`${pattern}|true`)
  return [
    ...grammar.patterns.flatMap((pattern) => [
      ...(working.has(pattern) ? [] : [`No ordinary example uses "${pattern}", so nothing shows it works.`]),
      ...(pattern.startsWith('{browser} ') && !thirdPerson.has(pattern) ? [`No ordinary example uses "${pattern}" naming another browser, so nothing shows it works there.`] : []),
      ...(!/\bshould\b/.test(pattern) || !unfailed(pattern) ? [] : [`No @fails example ends with "${pattern}", so it could always pass without anyone noticing.`]),
      ...(pattern.includes('{should}') && !failing.has(`${pattern}|false`) ? [`No @fails example ends with "${pattern}" saying "should", so it could always pass when it should.`] : []),
      ...(pattern.includes('{should}') && !failing.has(`${pattern}|true`) ? [`No @fails example ends with "${pattern}" saying "should not", so it could always pass when it shouldn't.`] : []),
    ]),
    ...properties.flatMap((property) => [
      ...(failingProperties.has(`${property}|false`) ? [] : [`No @fails example ends with "should be ${property}", so it could always pass.`]),
      ...(failingProperties.has(`${property}|true`) ? [] : [`No @fails example ends with "should not be ${property}", so it could always pass.`]),
    ]),
  ]
}

export function specFiles(dir = join(root, 'spec')) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return specFiles(path)
    return entry.name.endsWith('.feature.md') ? [path] : []
  }).sort()
}

const GROUPS = { nouns: 'Nouns', verbs: 'Verbs', properties: 'Properties' }

/** The glossary is generated, so a definition can't drift from the tests beside it. */
export function renderGlossary(files = specFiles()) {
  const groups = Object.fromEntries(Object.keys(GROUPS).map((k) => [k, []]))
  for (const file of files) {
    const rel = relative(root, file)
    const group = rel.split(/[\\/]/)[1]
    const source = readFileSync(file, 'utf8')
    const document = parse(source)
    const definition = definitionOf(source)
    groups[group].push({ name: document.feature.name, definition, rel, examples: examplesOf(document).length })
  }
  const sections = Object.entries(GROUPS).flatMap(([key, title]) => {
    const rows = groups[key].sort((a, b) => a.name.localeCompare(b.name))
      .map((t) => `| [${t.name}](${t.rel.replace(/\\/g, '/')}) | ${t.definition} | ${t.examples} |`)
    return [`## ${title}`, '', '| Term | Meaning | Examples |', '|---|---|---|', ...rows, '']
  })
  return ['# Glossary', '', 'Generated from `spec/` by `pnpm glossary`. Do not edit by hand.', '', ...sections].join('\n')
}

// ================
// Coverage: every item in the standards, and every word in the grammar, needs a decision.

const SOURCES = {
  role: { title: 'ARIA roles', file: 'aria-roles.json' },
  aria: { title: 'ARIA states and properties', file: 'aria-attributes.json' },
  event: { title: 'DOM events', file: 'dom-events.json' },
  element: { title: 'HTML elements', file: 'html-elements.json' },
  pattern: { title: 'ARIA Authoring Practices patterns', file: 'apg-patterns.json' },
}

/** The verbs a grammar pattern offers: `I enter/select/choose ...` is three, and `I {click} ...` is the {click} type. */
function verbsOf(patterns) {
  const words = patterns.flatMap((pattern) => {
    const match = pattern.match(/^(?:\{browser\}|I) (\S+)/)
    if (!match) return []
    if (match[1] === '{should}') return ['see']
    if (match[1] === '{click}') return ['click']
    if (match[1] === '{drag}') return ['drag', 'drop']
    // Both voices are one verb: click(s), go(es), and copy/copies.
    const forms = match[1].replace(/\(e?s\)/, '').split('/')
    return forms.filter((form) => !forms.some((base) => base !== form && [`${base}s`, `${base}es`, `${base.replace(/y$/, '')}ies`].includes(form)))
  })
  return [...new Set(words)]
}

/** Every item that needs a decision, by group. */
export function universe(grammar = loadGrammar()) {
  const groups = {}
  for (const [prefix, { title, file }] of Object.entries(SOURCES)) {
    const { source, rule, items } = JSON.parse(readFileSync(join(root, 'coverage', 'sources', file), 'utf8'))
    groups[prefix] = { title, source, rule, keys: items.map((item) => `${prefix}:${item}`) }
  }
  const { elementProperty, namedElement, ...slots } = grammar.types
  groups.property = {
    title: 'Grammar: properties',
    source: 'parameter-types.json',
    keys: elementProperty.values.map((v) => `property:${v}`),
  }
  groups.verb = {
    title: 'Grammar: verbs',
    source: 'GRAMMAR.md',
    keys: verbsOf(grammar.patterns).map((v) => `verb:${v}`),
  }
  groups.word = {
    title: 'Grammar: other words',
    source: 'parameter-types.json',
    keys: [
      ...namedElement.extraWords.map((v) => `word:${v}`),
      // {drag} is a verb, and {should} is part of the grammar itself rather than vocabulary.
      ...Object.entries(slots).flatMap(([name, type]) => (['drag', 'should'].includes(name) || !type.values ? [] : type.values.map((v) => `word:${v}`))),
    ],
  }
  for (const group of Object.values(groups)) group.keys = [...new Set(group.keys)]
  return groups
}

const COVERS = [
  [/^ARIA (?:role|roles)$/, 'role'],
  [/^ARIA (?:state|states|property|properties)$/, 'aria'],
  [/^HTML$/, 'element'],
  [/^DOM events?$/, 'event'],
  [/^Patterns?$/, 'pattern'],
]

/**
 * What an entry says it covers, from the lines in its definition: `- **ARIA role:** `button``.
 * "Words" can be grammar properties, verbs or other words, so all three are returned.
 */
export function coversOf(source) {
  const keys = []
  const body = source.split(/^#{2,6}\s/m)[0]
  for (const [, label, rest] of body.matchAll(/^- \*\*([^*:]+):\*\*(.*)$/gm)) {
    const values = [...rest.matchAll(/`([^`]+)`/g)].map((m) => m[1])
    if (label === 'Words') {
      for (const v of values) keys.push(`property:${v}`, `verb:${v}`, `word:${v}`)
      continue
    }
    const prefix = COVERS.find(([label2]) => label2.test(label))?.[1]
    if (!prefix) continue
    for (const v of values) keys.push(`${prefix}:${prefix === 'element' ? v.match(/^<([\w-]+)/)?.[1] ?? v : v}`)
  }
  return new Set(keys)
}

/** Reads every entry, by its name relative to spec/, such as "nouns/button". */
export function readEntries(files = specFiles()) {
  return new Map(files.map((file) => {
    const source = readFileSync(file, 'utf8')
    const name = relative(join(root, 'spec'), file).replace(/\\/g, '/').replace(/\.feature\.md$/, '')
    return [name, { covers: coversOf(source), examples: examplesOf(parse(source)).length }]
  }))
}

export const readDecisions = () => JSON.parse(readFileSync(join(root, 'coverage', 'decisions.json'), 'utf8'))

/** Checks the decisions against the standards, the grammar and the entries. */
export function checkCoverage({ groups = universe(), decisions = readDecisions(), entries = readEntries() } = {}) {
  const problems = []
  const known = new Set(Object.values(groups).flatMap((g) => g.keys))

  for (const key of known) {
    if (!decisions[key]) problems.push(`${key} has no decision.`)
  }
  for (const [key, decision] of Object.entries(decisions)) {
    if (!known.has(key)) problems.push(`${key} has a decision, but isn't in any source any more.`)
    const entry = entries.get(decision.entry)
    if (decision.status === 'covered') {
      if (!entry) problems.push(`${key} is covered by ${decision.entry}, which doesn't exist.`)
      else if (!entry.covers.has(key)) problems.push(`${key} is covered by ${decision.entry}, which doesn't list it.`)
      else if (!entry.examples) problems.push(`${key} is covered by ${decision.entry}, which has no examples.`)
    } else if (decision.status === 'planned') {
      if (!decision.entry) problems.push(`${key} is planned, but doesn't say which entry.`)
      if (entry?.covers.has(key)) problems.push(`${key} is planned, but ${decision.entry} already covers it. Mark it covered.`)
    } else if (decision.status === 'later') {
      if (!decision.issue) problems.push(`${key} is for later, but doesn't name an issue.`)
    } else if (decision.status === 'excluded') {
      if (!decision.reason) problems.push(`${key} is excluded, but doesn't say why.`)
    } else {
      problems.push(`${key} has an unknown status: ${decision.status}`)
    }
  }
  for (const [name, entry] of entries) {
    for (const key of entry.covers) {
      if (/^(property|verb|word):/.test(key)) continue
      if (!known.has(key)) problems.push(`${name} lists ${key}, which isn't in any source.`)
    }
    if (![...entry.covers].some((key) => known.has(key))) problems.push(`${name} doesn't list anything it covers.`)
  }
  return problems.sort()
}

const STATUS = ['covered', 'planned', 'later', 'excluded']
const cell = (s) => String(s).replace(/\|/g, '\\|')
const short = (key) => `\`${key.slice(key.indexOf(':') + 1)}\``

/** Writes the report: the totals first, then what needs a person's judgement, then the plan. */
export function renderCoverage({ groups = universe(), decisions = readDecisions() } = {}) {
  const items = Object.entries(decisions)
  const count = (keys, status) => keys.filter((k) => decisions[k]?.status === status).length
  const out = ['# Coverage', '', 'Generated from `coverage/` by `pnpm coverage`. Do not edit by hand.', '']

  out.push('| Source | Items | Covered | Planned | Later | Excluded |', '|---|---|---|---|---|---|')
  for (const { title, keys } of Object.values(groups)) {
    out.push(`| ${title} | ${keys.length} | ${STATUS.map((s) => count(keys, s)).join(' | ')} |`)
  }
  const all = Object.values(groups).flatMap((g) => g.keys)
  out.push(`| **Total** | **${all.length}** | ${STATUS.map((s) => `**${count(all, s)}**`).join(' | ')} |`, '')

  out.push('## Where the lists come from', '', '| Source | From | What\'s kept |', '|---|---|---|')
  for (const { title, source, rule } of Object.values(groups).filter((g) => g.rule)) out.push(`| ${title} | ${source} | ${rule} |`)
  out.push('')

  const questions = new Map()
  for (const [key, d] of items) if (d.review) questions.set(d.review, [...(questions.get(d.review) ?? []), key])
  out.push('## Judgement calls', '')
  if (!questions.size) out.push('None at the moment.', '')
  for (const [question, keys] of questions) out.push(`- ${question}`, `  - ${keys.join(', ')}`, '')

  const byEntry = new Map()
  for (const [key, d] of items) if (d.status === 'planned') byEntry.set(d.entry, [...(byEntry.get(d.entry) ?? []), key])
  out.push(`## Planned entries (${byEntry.size})`, '', '| Entry | Covers |', '|---|---|')
  for (const entry of [...byEntry.keys()].sort()) out.push(`| \`${entry}\` | ${byEntry.get(entry).map((k) => `\`${k}\``).join(', ')} |`)
  out.push('')

  const byIssue = new Map()
  for (const [key, d] of items) if (d.status === 'later') byIssue.set(d.issue, [...(byIssue.get(d.issue) ?? []), key])
  out.push('## Later', '', '| Issue | Covers |', '|---|---|')
  for (const issue of [...byIssue.keys()].sort()) out.push(`| ${issue} | ${byIssue.get(issue).map((k) => `\`${k}\``).join(', ')} |`)
  out.push('')

  const byReason = new Map()
  for (const [key, d] of items) if (d.status === 'excluded') byReason.set(d.reason, [...(byReason.get(d.reason) ?? []), key])
  out.push('## Excluded', '', '| Reason | Items |', '|---|---|')
  for (const [reason, keys] of byReason) out.push(`| ${cell(reason)} | ${keys.map((k) => `\`${k}\``).join(', ')} |`)
  out.push('')

  return out.join('\n')
}
