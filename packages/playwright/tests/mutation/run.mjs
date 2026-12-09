#!/usr/bin/env node
// Mutation testing: breaks each step in turn, and runs the spec's examples that use it. A break that no example
// notices is behaviour a library could get wrong and still pass the spec. This tests the spec, not the steps.
//
//   node tests/mutation/run.mjs [--limit-minutes 60] [--jobs 3] [--only text] [--fresh] [--list]
//
// Results are saved as it goes to tmp/mutation/results.json, so running it again carries on where it stopped.
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { examplesOf, loadGrammar, parse, specFiles } from '../../node_modules/@quickpickle/web-spec/scripts/lib.js'

const root = fileURLToPath(new URL('../..', import.meta.url))
const specRoot = join(root, 'node_modules/@quickpickle/web-spec/spec')
const option = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? fallback : process.argv[i + 1] }
const flag = (name) => process.argv.includes(`--${name}`)
const limitMs = Number(option('limit-minutes', 60)) * 60000
const jobs = Number(option('jobs', 3))
const only = option('only', '')
const resultsFile = join(root, 'tmp/mutation/results.json')

// ================
// Which steps there are: everything the library registers that the grammar has a sentence for.

const source = ['src/actions.steps.ts', 'src/outcomes.steps.ts'].map((f) => readFileSync(join(root, f), 'utf8')).join('\n')
const registered = [...source.matchAll(/^(Given|When|Then)\((['`])(.*?)\2,/gm)].map((m) => m[3])
for (const [, verbs] of source.matchAll(/^mediaStep\('\w+', '([^']+)'/gm)) registered.push(`{actor} ${verbs} a/an/the {namedElement}`)
const types = JSON.parse(readFileSync(join(specRoot, '../parameter-types.json'), 'utf8'))
const steps = loadGrammar({ patterns: [...new Set(registered)], types })
const sentenceSteps = (text) => steps.matches(text)

// Only the steps that some sentence in the spec reaches are tested, and every pattern has to have one.
const examples = specFiles(specRoot).flatMap((file) => examplesOf(parse(readFileSync(file, 'utf8'))).map(({ scenario, tags }) => ({
  file, name: scenario.name, flaky: tags.includes('@flaky'),
  steps: scenario.steps.map((s) => ({ text: s.text, expressions: sentenceSteps(s.text) })),
})))
const reached = [...new Set(examples.flatMap((e) => e.steps.flatMap((s) => s.expressions)))]

// ================
// The mutants.

// A leading {actor} isn't passed to the step
const params = (expression) => [...expression.replace(/^\{actor\}/, '').matchAll(/\{(\w*)\}/g)].map((m) => m[1])
const THIRD_PERSON = '{third person}'
const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' }
const properties = types.elementProperty.values

function mutantsFor(expression) {
  const list = params(expression)
  const at = (name) => list.indexOf(name)
  const lastAt = (name) => list.lastIndexOf(name)
  const should = at('should')
  const out = []
  const add = (label, m, mentions) => out.push({ id: `${expression} :: ${label}`, expression, label, mentions, ...m })

  // A step in a named browser has to happen in that browser, not the current one.
  if (expression.startsWith('{actor}')) add('the browser is ignored', { kind: 'ignore-actor' }, THIRD_PERSON)

  if (should >= 0) {
    add('always passes when it should', { kind: 'always-pass', shouldParam: should, should: true })
    add('always passes when it should not', { kind: 'always-pass', shouldParam: should, should: false })
  }
  else add('does nothing', { kind: 'nothing' })

  // Each property, either way, is its own behaviour.
  if (expression === 'a/an/the {namedElement} {should} be {elementProperty}') {
    for (const value of properties) {
      const param = at('elementProperty')
      add(`"should be ${value}" always passes`, { kind: 'always-pass', shouldParam: should, should: true, param, value }, ` should be ${value}`)
      add(`"should not be ${value}" always passes`, { kind: 'always-pass', shouldParam: should, should: false, param, value }, ` not be ${value}`)
    }
  }
  if (at('ordinal') >= 0) add('every position means the first', { kind: 'replace', param: at('ordinal'), to: 'first' })
  if (at('compareText') >= 0) {
    const param = at('compareText')
    add('"be" means "contain"', { kind: 'replace', param, value: 'be', to: 'contain' }, ' be ')
    add('"contain" means "be"', { kind: 'replace', param, value: 'contain', to: 'be' }, ' contain ')
    add('"start with" means "contain"', { kind: 'replace', param, value: 'start with', to: 'contain' }, ' start with ')
    add('"end with" means "contain"', { kind: 'replace', param, value: 'end with', to: 'contain' }, ' end with ')
  }
  if (at('click') >= 0) {
    add('every kind of click is a plain click', { kind: 'drop-option', param: at('click'), key: 'modifiers,clickCount,button' }, '-click')
    if (expression === '{actor} {click} a/an/the {namedElement}') {
      add('modifier keys are ignored', { kind: 'drop-option', param: at('click'), key: 'modifiers' }, '-click')
      add('double and triple clicks are single', { kind: 'drop-option', param: at('click'), key: 'clickCount' }, '-click')
      add('right and middle clicks are left', { kind: 'drop-option', param: at('click'), key: 'button' }, '-click')
    }
  }
  if (at('drag') >= 0) {
    add('drag lets go', { kind: 'replace', param: at('drag'), value: 'drag', to: 'drop' }, 'I drag')
    add('drop keeps holding', { kind: 'replace', param: at('drag'), value: 'drop', to: 'drag' }, 'I drop')
  }
  if (at('direction') >= 0) for (const value of types.direction.values) {
    add(`${value} goes ${opposite[value]}`, { kind: 'replace', param: at('direction'), value, to: opposite[value] }, ` ${value}`)
  }
  if (at('position') >= 0) for (const value of ['top edge', 'bottom edge', 'left edge', 'right edge', 'top left corner', 'top right corner', 'bottom left corner', 'bottom right corner']) {
    add(`the ${value} means the center`, { kind: 'replace', param: at('position'), value, to: 'center' }, value)
  }
  if (at('requestMethod') >= 0) add('any method counts', { kind: 'replace', param: at('requestMethod') })
  if (at('browserDialog') >= 0) add('any kind of dialog counts', { kind: 'replace', param: at('browserDialog'), to: 'dialog' })
  if (at('networkStatus') >= 0) {
    add('offline means online', { kind: 'replace', param: at('networkStatus'), value: 'offline', to: 'online' }, ' offline')
    add('slow means online', { kind: 'replace', param: at('networkStatus'), value: 'slow', to: 'online' }, ' slow')
    add('online means offline', { kind: 'replace', param: at('networkStatus'), value: 'online', to: 'offline' }, ' online')
  }
  if (at('pageProperty') >= 0) add('url and title are swapped', { kind: 'replace', param: at('pageProperty'), value: 'url', to: 'title' }, 'the url')
  if (at('browserProperty') >= 0) add('browser and user agent are swapped', { kind: 'replace', param: at('browserProperty'), value: 'browser', to: 'user agent' }, 'the browser')
  if (/pixels/.test(expression) && at('int') >= 0) add('the distance is doubled', { kind: 'scale', param: at('int') })
  // The last named element of "in/on ..." is the region: looking at the whole page instead ignores it.
  if (/in\/on a\/an\/the \{namedElement\}$/.test(expression)) {
    add('the region is ignored', { kind: 'replace', param: lastAt('namedElement'), to: { name: 'body', word: 'element' } })
  }
  if (['a/an/the {namedElement} {should} be {elementProperty}', 'a/an/the {namedElement} {should} exist', 'a/an/the {namedElement} {should} be on the page', '{actor} {click} a/an/the {namedElement}', '{actor} enter/enters/select/selects/choose/chooses {string} in/for/from a/an/the {namedElement}'].includes(expression)) {
    add('the word is ignored', { kind: 'ignore-word', param: at('namedElement') })
  }
  return out
}

const all = reached.flatMap(mutantsFor)
const unreached = [...new Set(registered)].filter((e) => !reached.includes(e))
if (flag('list')) {
  console.log(all.map((m) => m.id).join('\n'))
  console.log(`\n${all.length} mutants. Steps no sentence in the spec reaches, which aren't tested: ${unreached.join(' | ') || 'none'}`)
  process.exit(0)
}

// ================
// Running them.

mkdirSync(join(root, 'tmp/mutation'), { recursive: true })
const saved = flag('fresh') || !existsSync(resultsFile) ? {} : JSON.parse(readFileSync(resultsFile, 'utf8'))
const save = () => writeFileSync(resultsFile, JSON.stringify(saved, null, 1))

/** The examples this mutant can affect: they use the step, and mention the value it changes, if any. */
const relevantTo = (m) => examples.filter((e) => e.steps.some((s) => s.expressions.includes(m.expression) && (!m.mentions || (m.mentions === THIRD_PERSON ? !s.text.startsWith('I ') : s.text.includes(m.mentions)))))

function runOne(m, mutant = m) {
  const relevant = relevantTo(m)
  if (!relevant.length) return Promise.resolve({ status: 'never-used', ms: 0 })
  const files = [...new Set(relevant.map((e) => relative(root, e.file).replace(/^.*web-spec\//, '')))]
  const dir = mkdtempSync(join(tmpdir(), 'mutation-'))
  const output = join(dir, 'results.json')
  const started = Date.now()
  return new Promise((resolve) => {
    execFile(process.execPath, [join(root, 'node_modules/vitest/vitest.mjs'), '--run', '--config', 'vite.mutation.config.ts', `--maxWorkers=${Math.max(2, Math.floor(8 / jobs))}`, '--reporter=json', `--outputFile=${output}`, ...files], {
      cwd: root, maxBuffer: 1024 * 1024 * 64, timeout: 600000,
      env: { ...process.env, MUTANT: JSON.stringify(mutant), MUTATION_SCREENSHOTS: `tmp/mutation/screenshots-${process.pid}-${Math.floor(Math.random() * 1e9)}` },
    }, () => {
      const ms = Date.now() - started
      if (!existsSync(output)) { rmSync(dir, { recursive: true, force: true }); return resolve({ status: 'error', ms }) }
      const results = JSON.parse(readFileSync(output, 'utf8'))
      rmSync(dir, { recursive: true, force: true })
      const wanted = new Set(relevant.filter((e) => !e.flaky).map((e) => `${relative(specRoot, e.file)}|${e.name}`))
      const failed = results.testResults.flatMap((t) => t.assertionResults.filter((a) => a.status === 'failed').map((a) => `${t.name.replace(/.*web-spec\/spec\//, '')}|${a.title.replace(/^Example: /, '').replace(/ \(@.*\)$/, '')}`))
      const caughtBy = failed.filter((k) => wanted.has(k))
      resolve({ status: caughtBy.length ? 'caught' : 'survived', caughtBy: caughtBy.length, relevant: wanted.size, other: failed.length - caughtBy.length, ms })
    })
  })
}

const started = Date.now()
const todo = all.filter((m) => !saved[m.id] && (!only || m.id.includes(only)))
console.log(`${all.length} mutants, ${todo.length} to run, ${jobs} at a time, stopping after ${limitMs / 60000} minutes`)

let next = 0, done = 0, stopped = false
async function worker() {
  while (next < todo.length) {
    if (Date.now() - started > limitMs) { stopped = true; return }
    const m = todo[next++]
    const result = await runOne(m)
    saved[m.id] = { expression: m.expression, label: m.label, ...result }
    save()
    done++
    const elapsed = (Date.now() - started) / 60000
    if (done % 10 === 0 || done === todo.length) console.log(`${done}/${todo.length} after ${elapsed.toFixed(1)} min, about ${(elapsed / done * (todo.length - done)).toFixed(0)} min left`)
  }
}
await Promise.all(Array.from({ length: jobs }, worker))

// ================
// The report.

const accepted = {
  // The spec leaves where a screenshot is saved up to the library, so nothing in a page can show it was taken.
  // The named and element forms can be noticed, through comparing and through failing on a missing element.
  '{actor} take(s) a screenshot :: does nothing': 'unobservable',
  '{actor} take(s) a screenshot :: the browser is ignored': 'unobservable',
  '{actor} take(s) a {string} screenshot :: the browser is ignored': 'unobservable',
  '{actor} take(s) a screenshot of a/an/the {namedElement} :: the browser is ignored': 'unobservable',
  '{actor} take(s) a {string} screenshot of a/an/the {namedElement} :: the browser is ignored': 'unobservable',
  // Waiting a while takes the same time in any browser.
  '{actor} wait(s) {int}ms :: the browser is ignored': 'unobservable',
  // The spec says every actor shares one clipboard, so it doesn't matter which browser sets it.
  '{actor} copy/copies {string} to the clipboard :: the browser is ignored': 'shared',
}
const gaps = Object.entries(saved).filter(([id, r]) => r.status !== 'caught' && !accepted[id])
for (const [id, r] of gaps) console.log(`${r.status}: ${id}`)
const values = Object.values(saved)
const count = (s) => values.filter((r) => r.status === s).length
console.log(`\n${stopped ? 'STOPPED AT THE TIME LIMIT. ' : ''}${values.length}/${all.length} run: ${count('caught')} caught, ${count('survived')} survived (${count('survived') - gaps.filter(([, r]) => r.status === 'survived').length} accepted), ${count('never-used')} never used, ${count('error')} errors, in ${((Date.now() - started) / 60000).toFixed(1)} min`)
if (stopped) process.exit(3)
if (gaps.length) process.exit(1)
