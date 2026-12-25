// The steps of gherkinspec's own spec. Each scenario has a spec of its own, in a temporary directory.
// @api and @markdown steps call gherkinspec's functions; @cli steps run the built command
// (dist/bin.mjs), so `pnpm build` first. Thens read the spec, or run `gherkinspec index`, if nothing has yet.
import { Before, After, Given, When, Then, DataTable, defineParameterType, type QuickPickleWorld } from 'quickpickle'
import { expect } from 'vitest'
import yaml from 'js-yaml'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { parseSpec, writeIndex, type SpecIssue, type SpecFeature, type SpecSubject, type SpecConfig, type SpecMedia } from '../../src/index'

type SpecWorld = QuickPickleWorld & { data: {
  dir:string
  parsed?:{ config?:SpecConfig, subjects?:SpecSubject[], errors:SpecIssue[], warnings:SpecIssue[] }
  checked?:boolean
  /** Whether the index has been written. */
  written?:boolean
  /** The feature the last Given wrote, and whether it ends in a rule. */
  feature?:{ path:string, inRule:boolean }
  /** The spec's file, as the Givens have set it so far. */
  config?:any
  run?:{ status:number|null, out:string, err:string }
} }

const file = (world:SpecWorld, path:string) => join(world.data.dir, path)
const read = (world:SpecWorld, path:string) => readFileSync(file(world, path), 'utf8')

function write(world:SpecWorld, path:string, text:unknown) {
  mkdirSync(dirname(file(world, path)), { recursive: true })
  writeFileSync(file(world, path), String(text))
}

/** The spec, read with parseSpec(): a wrong spec file is its only error. */
async function parsed(world:SpecWorld) {
  try { world.data.parsed ??= await parseSpec(file(world, '_gherkinspec.yml')) }
  catch (e:any) { world.data.parsed = { errors: [e], warnings: [] } }
  return world.data.parsed!
}

/** The last command's output, after running `gherkinspec index` if no command has run. */
function ran(world:SpecWorld, command = world.data.run ? '' : 'gherkinspec index') {
  if (command) {
    const args = command.replace(/^gherkinspec\s*/, '').split(/\s+/).filter(Boolean)
    const { status, stdout, stderr } = spawnSync('node', [join(__dirname, '../../dist/bin.mjs'), ...args], { cwd: world.data.dir, encoding: 'utf8' })
    world.data.run = { status, out: stdout, err: stderr }
  }
  return world.data.run!
}

/** Writes or checks the index: with writeIndex() in @api, or the command in @cli. */
async function index(world:SpecWorld, check:boolean) {
  if (world.info.tags.includes('@cli')) return ran(world, `gherkinspec index${check ? ' --check' : ''}`)
  const result = await writeIndex({ file: file(world, '_gherkinspec.yml'), check })
  world.data.written ||= !check
  world.data.parsed = { ...result.spec, errors: result.errors }
  world.data.checked = !result.changed && !result.errors.length
}

/** The spec's rules and scenarios, in every feature. */
async function features(world:SpecWorld) {
  return ((await parsed(world)).subjects ?? []).flatMap(s => [s.feature, ...s.facets]).filter((f): f is SpecFeature => !!f)
}
const rule = async (world:SpecWorld, name:string) => (await features(world)).flatMap(f => f.rules).find(r => r.name === name)!
const scenario = async (world:SpecWorld, name:string) => (await features(world))
  .flatMap(f => [...f.scenarios, ...f.rules.flatMap(r => r.scenarios)]).find(s => s.name === name)!

/** The feature the last Given wrote, after writing a "Default" feature if none has been. */
function lastFeature(world:SpecWorld) {
  if (!world.data.feature) {
    world.data.feature = { path: 'Default.feature', inRule: false }
    write(world, 'Default.feature', 'Feature: Default\n')
  }
  return world.data.feature
}

/**
 * Adds lines to the feature the last Given wrote, or to a "Default" feature if none has been: a rule's
 * scenarios are indented under it.
 */
function add(world:SpecWorld, text:string, layer?:string) {
  const { path, inRule } = lastFeature(world)
  const indent = inRule && !text.startsWith('Rule:') ? '    ' : '  '
  const lines = [...layer ? [layer] : [], ...text.split('\n')].map(line => indent + line)
  writeFileSync(file(world, path), read(world, path) + lines.join('\n') + '\n')
  if (text.startsWith('Rule:')) world.data.feature!.inRule = true
}

/** Sets a setting of the spec's file, by its path: "markdown.spacing". */
function config(world:SpecWorld, path:string, value:unknown) {
  const keys = path.split('.')
  let at = world.data.config ??= {}
  for (const key of keys.slice(0, -1)) at = at[key] ??= {}
  at[keys[keys.length - 1]] = value
  write(world, '_gherkinspec.yml', yaml.dump(world.data.config))
}
function layer(world:SpecWorld, name:string, group?:string) {
  config(world, 'layers', [...world.data.config?.layers ?? [], { name, ...group ? { group } : {} }])
}

/** The README, after writing the index if it hasn't been: with the command in @cli. */
async function readme(world:SpecWorld) {
  if (world.info.tags.includes('@cli')) ran(world)
  else if (!world.data.written) await index(world, false)
  return read(world, 'README.md')
}

/**
 * A feature's, rule's or scenario's images, files and links, as the table's rows. A header row names
 * their fields; without one, the rows are `type | uri`.
 */
function expectMedia(media:SpecMedia[], table:DataTable) {
  const raw = table.raw()
  const [header, ...rows] = raw[0][0] === 'type' ? raw : [['type', 'uri'], ...raw]
  expect(media.map(m => header.map(field => (m as any)[field] ?? ''))).toEqual(rows)
}

const today = () => {
  const now = new Date()
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-')
}

Before(async (world:SpecWorld) => {
  world.data.dir = mkdtempSync(join(tmpdir(), 'gherkinspec-'))
  write(world, '_gherkinspec.yml', '')
})
After(async (world:SpecWorld) => rmSync(world.data.dir, { recursive: true, force: true }))

// Tags: a layer, or others like @spec:merge.
defineParameterType({ name: 'layer', regexp: /@[\w:-]+(?: @[\w:-]+)*/ })
defineParameterType({ name: 'layergroup', regexp: /behavior|interaction/ })
// Its keyword: Feature, Rule, Scenario or Example.
defineParameterType({ name: 'gherkinstructure', regexp: /feature|rule|scenario|example/, transformer: (s:string) => s[0].toUpperCase() + s.slice(1) })

Given('the following config:', (world:SpecWorld, text:string) => {
  world.data.config = yaml.load(String(text)) ?? {}
  write(world, '_gherkinspec.yml', text)
})
// The value is YAML: "full", "3".
Given('the {string} config is {string}', (world:SpecWorld, path:string, value:string) => config(world, path, yaml.load(value)))
// "@api" or "api": both name the same layer.
Given('a(n) {string} {layergroup} layer', (world:SpecWorld, name:string, group:string) => layer(world, name, group))
Given('a(n) {string} layer in a(n) {string} group', (world:SpecWorld, name:string, group:string) => layer(world, name, group))
Given('a(n) {string} layer with no group', (world:SpecWorld, name:string) => layer(world, name))
// A table with no header: name | group
Given('the following layers:', (world:SpecWorld, table:DataTable) => table.raw().forEach(([name, group]) => layer(world, name, group)))
Given('no layers are configured', (world:SpecWorld) => config(world, 'layers', []))
// "Accounts: Lifecycle" is in Accounts-Lifecycle.feature, unless it's given a file.
Given('a(n) {string} feature', (world:SpecWorld, name:string) => {
  world.data.feature = { path: `${name.replace(/:\s*/g, '-')}.feature`, inRule: false }
  write(world, world.data.feature.path, `Feature: ${name}\n`)
})
Given('a(n) {string} feature in {string}', (world:SpecWorld, name:string, path:string) => {
  world.data.feature = { path, inRule: false }
  write(world, path, `Feature: ${name}\n`)
})
// Rules and scenarios are added to the last feature, as in a feature file: a scenario after a rule is in it.
Given('a(n) {string} rule', (world:SpecWorld, name:string) => add(world, `Rule: ${name}`))
Given('a(n) {string} {layer} rule', (world:SpecWorld, name:string, layer:string) => add(world, `Rule: ${name}`, layer))
Given('a(n) {string} scenario( with no layer)', (world:SpecWorld, name:string) => add(world, `Scenario: ${name}`))
Given('a(n) {string} {layer} scenario', (world:SpecWorld, name:string, layer:string) => add(world, `Scenario: ${name}`, layer))
Given('a(n) {string} example', (world:SpecWorld, name:string) => add(world, `Example: ${name}`))
Given('a(n) {string} {layer} example', (world:SpecWorld, name:string, layer:string) => add(world, `Example: ${name}`, layer))
Given('a(n) {string} {gherkinstructure} with the following description text:', (world:SpecWorld, name:string, keyword:string, text:string) => {
  const description = String(text).split('\n').map(line => line && `  ${line}`).join('\n')
  if (keyword !== 'Feature') return add(world, `${keyword}: ${name}\n${description}`)
  world.data.feature = { path: `${name.replace(/:\s*/g, '-')}.feature`, inRule: false }
  write(world, world.data.feature.path, `Feature: ${name}\n${description}\n`)
})
/** A Scenario Outline whose examples are n: 1, 2, 3… */
const outline = (world:SpecWorld, name:string, count = 1, tags?:string) => {
  const rows = Array.from({ length: count }, (_, i) => `\n    | ${i + 1} |`).join('')
  add(world, `Scenario Outline: ${name}\n  Examples:\n    | n |${rows}`, tags)
}
Given('a(n) {string} scenario outline', (world:SpecWorld, name:string) => outline(world, name))
Given('a(n) {string} scenario outline with {int} examples', (world:SpecWorld, name:string, count:number) => outline(world, name, count))
Given('a(n) {string} {layer} scenario outline with {int} examples', (world:SpecWorld, name:string, tags:string, count:number) => outline(world, name, count, tags))
Given('the following feature:', (world:SpecWorld, text:string) => {
  const name = String(text).match(/Feature:\s*(.+)/)![1].trim()
  write(world, `${name.replace(/:\s*/g, '-')}.feature`, text)
})
Given('the following feature in {string}:', (world:SpecWorld, path:string, text:string) => write(world, path, text))
Given('the file {string}', (world:SpecWorld, path:string) => write(world, path, ''))
Given('the README:', (world:SpecWorld, text:string) => write(world, 'README.md', text))
Given('the index was generated on {string}', async (world:SpecWorld, date:string) => {
  await writeIndex({ file: file(world, '_gherkinspec.yml') })
  write(world, 'README.md', read(world, 'README.md').replace(/generated on \S+/, `generated on ${date}`))
})

When('I run {string}', (world:SpecWorld, command:string) => { ran(world, command) })
When('the index is written', (world:SpecWorld) => index(world, false))
When('the index is checked', (world:SpecWorld) => index(world, true))

Then('the following subjects should exist:', async (world:SpecWorld, table:DataTable) => {
  const spec = await parsed(world)
  const names = spec.subjects?.flatMap(s => [s.name, ...s.facets.map(f => `${s.name}: ${f.facet}`)])
  expect(names).toEqual(table.raw().map(row => row[0]))
})
// A table with a header row: name, group, and optionally description.
Then('the following layers should exist:', async (world:SpecWorld, table:DataTable) => {
  const [header, ...rows] = table.raw()
  const layers = (await parsed(world)).config?.layers.map(l => header.map(column => (l as any)[column] ?? ''))
  expect(layers).toEqual(rows)
})
Then('the {string} scenario should be in the following layers:', async (world:SpecWorld, name:string, table:DataTable) => {
  expect((await scenario(world, name)).layers).toEqual(table.raw().map(row => row[0]))
})
Then('the {string} feature should have the following media:', async (world:SpecWorld, name:string, table:DataTable) => {
  const subject = (await parsed(world)).subjects!.find(s => s.name === name)!
  expectMedia(subject.feature!.media, table)
})
Then('the {string} rule should have the following media:', async (world:SpecWorld, name:string, table:DataTable) => {
  expectMedia((await rule(world, name)).media, table)
})
Then('the {string} scenario should have the following media:', async (world:SpecWorld, name:string, table:DataTable) => {
  expectMedia((await scenario(world, name)).media, table)
})
Then('the image {string} should be the file {string}', async (world:SpecWorld, uri:string, path:string) => {
  const media = (await features(world)).flatMap(f => [...f.scenarios, ...f.rules.flatMap(r => r.scenarios)]).flatMap(s => s.media)
  expect(relative(world.data.dir, media.find(m => m.uri === uri)!.path!)).toBe(path)
})

// Warnings don't stop a spec from parsing.
Then('the spec should parse', async (world:SpecWorld) => {
  expect((await parsed(world)).errors.map(i => i.message)).toEqual([])
})
Then('the spec should parse with a(n) {string} warning', async (world:SpecWorld, type:string) => {
  const { errors, warnings } = await parsed(world)
  expect(errors.map(i => i.message)).toEqual([])
  expect(warnings.map(i => i.type)).toContain(type)
})
Then('the spec should have a(n) {string} error', async (world:SpecWorld, type:string) => {
  expect((await parsed(world)).errors.map(i => i.type)).toContain(type)
})

Then('the output should contain:', async (world:SpecWorld, text:string) => {
  expect(await readme(world)).toContain(String(text))
})
Then('the output should not/NOT contain:', async (world:SpecWorld, text:string) => {
  expect(await readme(world)).not.toContain(String(text))
})
Then('the output should not contain {string}', async (world:SpecWorld, text:string) => {
  expect(await readme(world)).not.toContain(text)
})
Then('the README should contain:', (world:SpecWorld, text:string) => expect(read(world, 'README.md')).toContain(String(text)))
Then('the README should start with:', (world:SpecWorld, text:string) => expect(read(world, 'README.md').startsWith(String(text))).toBe(true))
Then('the README should end with:', (world:SpecWorld, text:string) => expect(read(world, 'README.md').trimEnd().endsWith(String(text).trimEnd())).toBe(true))
Then('the README should not contain {string}', (world:SpecWorld, text:string) => expect(read(world, 'README.md')).not.toContain(text))
Then('the file {string} should contain:', (world:SpecWorld, path:string, text:string) => expect(read(world, path)).toContain(String(text)))
Then('there should be no README', (world:SpecWorld) => expect(existsSync(file(world, 'README.md'))).toBe(false))
Then('the index should be dated today', (world:SpecWorld) => expect(read(world, 'README.md')).toContain(`index generated on ${today()} -->`))
Then('the index should be dated {string}', (world:SpecWorld, date:string) => expect(read(world, 'README.md')).toContain(`index generated on ${date} -->`))
Then('the check should pass', (world:SpecWorld) => expect(world.data.checked).toBe(true))
Then('the check should fail', (world:SpecWorld) => expect(world.data.checked).toBe(false))

Then('the command should succeed', (world:SpecWorld) => expect(ran(world).status).toBe(0))
Then('the command should fail', (world:SpecWorld) => expect(ran(world).status).toBe(1))
Then('I should see {string}', (world:SpecWorld, text:string) => {
  const { out, err } = ran(world)
  expect(out + err).toContain(text)
})
Then('I should see a(n) {string} {word}', (world:SpecWorld, type:string, kind:string) => {
  const mark = kind === 'warning' ? '⚠' : '✗'
  expect(ran(world).err.split('\n').filter(line => line.startsWith(mark))).toContainEqual(expect.stringContaining(type))
})

/**
 * Checks the blank lines around a kind of line in the index: its levels are 1 subjects (##),
 * 2 subheadings (###), 3 and 4 list items, by indent. A blank line between two lines is checked
 * only from the shallower one: before a rule, the blank after its last scenario is the rule's.
 */
async function spaced(world:SpecWorld, level:number, spacing:string) {
  const text = await readme(world)
  const lines = text.slice(text.search(/<!-- GherkinSpec\b/), text.search(/<!-- \/GherkinSpec/)).split('\n').slice(1)
  const levelOf = (line:string) => line.startsWith('### ') ? 2 : line.startsWith('## ') ? 1 : line.match(/^( *)- /) ? 3 + line.match(/^ */)![0].length / 2 : 0
  const items = lines.flatMap((line, i) => line.trim() ? [{ i, level: levelOf(line) }] : [])
  const checked = items.filter(item => item.level === level)
  expect(checked.length).toBeGreaterThan(0)
  for (const item of checked) {
    const at = items.indexOf(item), prev = items[at - 1], next = items[at + 1]
    if (prev && prev.level >= level) expect(prev.i < item.i - 1, `blank line before "${lines[item.i]}"`).toBe(spacing.startsWith('before'))
    if (next && next.level >= level) expect(next.i > item.i + 1, `blank line after "${lines[item.i]}"`).toBe(spacing.endsWith('after'))
  }
}
defineParameterType({ name: 'spacing', regexp: /tight|before and after|before|after/ })
Then('subjects are spaced {spacing}', (world:SpecWorld, spacing:string) => spaced(world, 1, spacing))
Then('subheadings are spaced {spacing}', (world:SpecWorld, spacing:string) => spaced(world, 2, spacing))
Then('level {int} listitems are spaced {spacing}', (world:SpecWorld, level:number, spacing:string) => spaced(world, level + 2, spacing))

// Its bullet in the index, without the "- ": "Example `@mobile`".
Then('the {string} scenario should show as {string}', async (world:SpecWorld, name:string, shown:string) => {
  const bullet = (await readme(world)).split('\n').find(line => /^\s*- /.test(line) && line.includes(name))
  expect(bullet?.replace(/^\s*- /, '')).toBe(shown)
})

defineParameterType({ name: 'showhide', regexp: /show|hide/ })
Then('the README should {showhide} the layer paragraph', async (world:SpecWorld, show:string) => {
  expect((await readme(world)).includes('This Gherkin Spec addresses application functionality')).toBe(show === 'show')
})
Then('the README should show {string} {int} time(s)', async (world:SpecWorld, text:string, int:number) => {
  expect((await readme(world)).split(text).length - 1).toBe(int)
})
Then('the README should {showhide} {string}', async (world:SpecWorld, show:string, text:string) => {
  expect((await readme(world)).includes(text)).toBe(show === 'show')
})
Then('the README should {showhide} the layer list', async (world:SpecWorld, show:string) => {
  expect((await readme(world)).includes('## Layers\n')).toBe(show === 'show')
  expect((await readme(world)).includes('* Behavior\n  * `@api`')).toBe(show === 'show')
})
