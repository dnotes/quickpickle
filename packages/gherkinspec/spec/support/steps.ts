// The steps of gherkinspec's own spec. Each scenario has a spec of its own, in a temporary directory.
// @api and @markdown steps call gherkinspec's functions; @cli steps run the built command
// (dist/bin.mjs), so `pnpm build` first; @html scenarios open the manual in Playwright at their first step that isn't a Given.
// Thens read the spec, or run `gherkinspec index`, if nothing has yet.
// The steps are in the order of the spec's index: those every subject uses, then each subject's.
import { Before, BeforeStep, After, Given, When, Then, DataTable, defineParameterType, setWorldConstructor } from 'quickpickle'
import { expect } from 'vitest'
import yaml from 'js-yaml'
import MarkdownIt from 'markdown-it'
import { PlaywrightWorld, type Locator, type Page } from '@quickpickle/playwright'
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { createHash } from 'node:crypto'
import { parseSpec, writeIndex, writeHtml, specJson, guideFiles, writeGuideFiles, type SpecIssue, type SpecFeature, type SpecSubject, type SpecConfig, type SpecMedia } from '../../src/index'

// ===========================================================================
// The world: each scenario's spec, and the manual's names for its screen
// ===========================================================================

// The manual's names for the parts of its screen, which every web-spec step understands, as in `I click
// "Two" in the "Index" region` or `I click "Settings" in the "App bar" menu`.
const parts:Record<string, string> = {
  'Index region': 'nav[aria-label="Index"]',
  'App bar menu': 'nav[aria-label="App bar"]',
  'Settings menu': 'section.settings',
  'Manual region': 'main',
}
// ...and the parts of what's being read: the scenario the manual's script marks as current, or without
// JavaScript, the one linked to; or else the top one, the first whose bottom is below what sticks.
// Each is found from the scenario's group: it and the scenarios that share its name.
const current:Record<string, (group:string) => string> = {
  'Current Scenario region': group => `${group} > article.scenario`,
  'Current Rule region': group => `.rule:has(${group})`,
  'Current Background region': group => `.rule:has(${group}) > :is(section.background, .no-background)`,
  'Sticky Header region': group => `.subject:has(${group}) > .banner, .subheading:has(${group}) > .banner`,
}

class SpecWorld extends PlaywrightWorld {
  declare data:{
  /** The scenario's own directory, with the spec's directory in it: `project/spec`. */
  root:string
  dir:string
  /** The environment its commands run in. */
  env?:NodeJS.ProcessEnv
  parsed?:{ config?:SpecConfig, subjects?:SpecSubject[], errors:SpecIssue[], warnings:SpecIssue[] }
  checked?:boolean
  /** Whether the index has been written. */
  written?:boolean
  /** The feature the last Given wrote, and whether it ends in a rule. */
  feature?:{ path:string, inRule:boolean }
  /** The spec's file, as the Givens have set it so far. */
  config?:any
  /** The last command's output, and the prompts it showed, in order. */
  run?:{ status:number|null, out:string, err:string }
  /** The last command run with its questions answered, which may still be asking them. */
  asking?:Asking
  /** Whether the manual has been opened, in @html. */
  opened?:boolean
  /** Whether the manual has stopped scrolling, in this step. */
  settled?:boolean
  /** The spec, as `gherkinspec json` writes it. */
  json?:any
}

  // `the "Example" section` is the triangle before a subject's or subheading's name in the Index.
  protected locatorsFor(el:Locator|Page, identifier:string, word:string, includeHidden:boolean) {
    const part = word === 'section' ? `li:is(.subject, .subheading):has(> a:text-is(${JSON.stringify(identifier)})) > details > summary` : parts[`${identifier} ${word}`]
    if (!part) return super.locatorsFor(el, identifier, word, includeHidden)
    const locator = el.locator(part)
    return { partial: locator, exact: locator }
  }

  /**
   * What every screenshot step does. Screenshots match only from the same browsers and fonts, so
   * they're taken and compared only in Playwright's Docker image (`pnpm test:visual`), and outside
   * it this does nothing. With `pnpm test:visual:update`, it saves a new screenshot instead.
   */
  async expectScreenshotMatch(locator:Locator|Page, path:string, options?:object) {
    // The image keeps its browsers in /ms-playwright, and says so in this variable.
    if (process.env.PLAYWRIGHT_BROWSERS_PATH !== '/ms-playwright') return
    if (!process.env.UPDATE_SCREENSHOTS) return super.expectScreenshotMatch(locator, path, options)
    const file = this.getScreenshotPath(path)
    await locator.screenshot({ ...this.screenshotOptions, ...options, path: file })
    // What an earlier failed comparison left beside it is out of date now.
    rmSync(`${file}.actual.png`, { force: true })
    rmSync(`${file}.diff.png`, { force: true })
  }

  // A person clicks only what they can see: the App bar has buttons for small screens and for larger
  // ones, with the same names, and shows one set.
  getTextLocator(el:Locator|Page, text:string, exact = false) {
    const found = super.getTextLocator(el, text, exact)
    return this.info.stepType === 'Action' ? found.filter({ visible: true }) : found
  }

  // Whatever's found, it's found once the manual has stopped scrolling, after following a link.
  async getTarget(el:Locator|Page, identifier:string, role:string, text:string|null = null, options:{ wait?:boolean|'try', includeHidden?:boolean } = {}) {
    // Doing something in the Index or the Settings opens them first, from the App bar, as a person would.
    const opens = ({ 'Index region': 'Show Index', 'Settings menu': 'Settings' } as Record<string, string>)[`${identifier} ${role}`]
    if (opens && this.info.stepType === 'Action' && !await this.fullPage.locator(parts[`${identifier} ${role}`]).isVisible()) {
      await this.fullPage.locator('nav[aria-label="App bar"] label:visible', { hasText: opens }).click()
    }
    if (!this.data.settled) {
      // (polled from here, since the page can't run timers without JavaScript)
      for (let last = -1, still = 0; still < 5; await this.fullPage.waitForTimeout(16)) {
        const now = await this.fullPage.evaluate(() => scrollY)
        still = now === last ? still + 1 : 0
        last = now
      }
      this.data.settled = true
    }
    const part = current[`${identifier} ${role}`]
    if (!part) return super.getTarget(el, identifier, role, text, options)
    const [group, nth] = await this.fullPage.locator('article.scenario').evaluateAll(scenarios => {
      // With JavaScript, it's the one the script marks; without, the one linked to, since the page can't
      // always scroll that to the top. Or else it's the one at the top, below its group's scroll margin.
      const target = document.querySelector('main :target')
      const marked = document.documentElement.classList.contains('js')
        ? document.querySelector('article.scenario.current')
        : target && (target.closest('article.scenario') ?? target.querySelector('article.scenario'))
      const top = marked ?? scenarios.filter(el => el.checkVisibility())
        .find(el => el.getBoundingClientRect().bottom > parseFloat(getComputedStyle(el.parentElement!).scrollMarginTop) + 8) ?? scenarios[0]
      return [top.parentElement!.id, [...top.parentElement!.children].filter(el => el.matches('article.scenario')).indexOf(top)] as const
    })
    const found = el.locator(part(`[id="${group}"]`))
    return role === 'region' && identifier === 'Current Scenario' ? found.nth(nth) : found
  }
}
setWorldConstructor(SpecWorld)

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
    const { status, stdout, stderr } = spawnSync(process.execPath, [join(__dirname, '../../dist/bin.mjs'), ...args], { cwd: world.data.dir, encoding: 'utf8', env: world.data.env })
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

/** The spec's features, and a scenario in any of them. */
async function features(world:SpecWorld) {
  return ((await parsed(world)).subjects ?? []).flatMap(s => [s.feature, ...s.subheadings]).filter((f): f is SpecFeature => !!f)
}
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

/** The README, after writing the index if it hasn't been: with the command in @cli. */
async function readme(world:SpecWorld) {
  if (world.info.tags.includes('@html')) throw new Error(`"${world.info.step}" checks the Markdown index: tag its scenario @markdown, not @html`)
  if (world.info.tags.includes('@cli')) ran(world)
  else if (!world.data.written) await index(world, false)
  return read(world, 'README.md')
}

/**
 * Writes the manual, with writeHtml(); returns its page's path. It's written into the folder the html
 * setting names, or else into `manual`, since most of the manual's scenarios don't say where it goes.
 */
async function manual(world:SpecWorld, copyAssets = false) {
  const folder = world.data.config?.html ? undefined : 'manual'
  const { path, spec, errors } = await writeHtml({ file: file(world, '_gherkinspec.yml'), folder, copyAssets })
  world.data.parsed = { ...spec, errors }
  world.data.written = true
  return path!
}

/** In @html, opens the web page, after writing it if it hasn't been. */
async function page(world:SpecWorld) {
  if (!world.data.opened) {
    await world.page!.goto(`file://${await manual(world)}`)
    world.data.opened = true
  }
  return world.page!
}

/** The output's text: the README's, or in @html, the web page's, without its script and styles. */
async function output(world:SpecWorld) {
  if (!world.info.tags.includes('@html')) return readme(world)
  return (await page(world)).evaluate(() => {
    const body = document.body.cloneNode(true) as HTMLElement
    body.querySelectorAll('script, style').forEach(el => el.remove())
    return body.textContent!
  })
}

// Each scenario's spec is in a directory of its own, in a project's: what's outside the spec's
// directory, or the project's, is still the scenario's.
Before(async (world:SpecWorld) => {
  world.data.root = mkdtempSync(join(tmpdir(), 'gherkinspec-'))
  world.data.dir = join(world.data.root, 'project', 'spec')
  write(world, '_gherkinspec.yml', '')
})
After(async (world:SpecWorld) => rmSync(world.data.root, { recursive: true, force: true }))
// In @html, the manual opens at the first step that isn't a Given, once they've written the spec.
// Each step looks for what it names once the manual has stopped scrolling.
BeforeStep(async (world:SpecWorld) => {
  world.data.settled = false
  if (world.info.tags.includes('@html') && world.info.stepType !== 'Context') await page(world)
  // Axe reads colors as they are at that moment, so the Background pane, while it fades in, seems to have
  // almost no contrast. Its checks wait until nothing has been fading or moving for a few frames.
  if (world.info.step === 'all accessibility tests should pass') {
    for (let still = 0; still < 5; await world.fullPage.waitForTimeout(16)) {
      still = await world.fullPage.evaluate(() => document.getAnimations().length) ? 0 : still + 1
    }
  }
})

// ===========================================================================
// Steps every subject uses
// ===========================================================================

// Tags: a layer, or others like @spec:merge.
defineParameterType({ name: 'layer', regexp: /@[\w:-]+(?: @[\w:-]+)*/ })

Given('the following config:', (world:SpecWorld, text:string) => {
  world.data.config = yaml.load(String(text)) ?? {}
  write(world, '_gherkinspec.yml', text)
})
// The value is YAML: "full", "3".
Given('the {string} config is {string}', (world:SpecWorld, path:string, value:string) => config(world, path, yaml.load(value)))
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
Given('the following feature:', (world:SpecWorld, text:string) => {
  const name = String(text).match(/Feature:\s*(.+)/)![1].trim()
  write(world, `${name.replace(/:\s*/g, '-')}.feature`, text)
})
Given('the following feature in {string}:', (world:SpecWorld, path:string, text:string) => write(world, path, text))
Given('a/an/the {string} file(:)', (world:SpecWorld, path:string, text?:string) => write(world, path, text ?? ''))
Given('the README:', (world:SpecWorld, text:string) => write(world, 'README.md', text))

// Warnings don't stop a spec from parsing.
Then('the spec should parse', async (world:SpecWorld) => {
  expect((await parsed(world)).errors.map(i => i.message)).toEqual([])
})
Then('the spec should have a(n) {string} error', async (world:SpecWorld, type:string) => {
  expect((await parsed(world)).errors.map(i => i.type)).toContain(type)
})

/**
 * HTML as blocks of text, to compare a web page with the Markdown expected of the index: each
 * heading's, paragraph's and list item's own text (not its Gherkin keyword), split at its line breaks, and
 * each image as `img:example.png`. Without `html`, the page's.
 */
async function blocks(world:SpecWorld, html?:string) {
  return (await page(world)).evaluate(html => {
    const root = html ? new DOMParser().parseFromString(html, 'text/html').body : document.body
    const inner = new Set(['UL', 'OL', 'P', 'DIV', 'PRE', 'TABLE', 'SECTION', 'ARTICLE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SCRIPT', 'STYLE'])
    const out:string[] = []
    for (const el of root.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li')) {
      let text = ''
      const push = () => { if (text.trim()) out.push(text.replace(/\s+/g, ' ').trim()); text = '' }
      const walk = (node:Node) => node.childNodes.forEach(child => {
        if (child.nodeType === Node.TEXT_NODE) text += child.textContent
        else if (child.nodeName === 'BR') push()
        else if (child.nodeName === 'IMG') { push(); out.push(`img:${(child as Element).getAttribute('src')!.split('/').pop()}`) }
        else if (!inner.has(child.nodeName) && !(child as Element).classList?.contains('keyword')) walk(child)
      })
      walk(el)
      push()
    }
    return out
  }, html)
}

/** Whether the Markdown's blocks are in the web page, in order (see blocks()). */
async function pageContains(world:SpecWorld, markdown:string) {
  const expected = await blocks(world, new MarkdownIt({ html: true }).render(markdown))
  const found = await blocks(world)
  let at = 0
  for (const block of found) if (block === expected[at]) at++
  return { contains: at === expected.length, expected, found }
}

// In @html, the Markdown is compared with the web page as blocks of text, in order (see blocks()).
Then('the output {should} contain:', async (world:SpecWorld, should:boolean, text:string) => {
  if (!world.info.tags.includes('@html')) return expect((await readme(world)).includes(String(text))).toBe(should)
  const { contains, expected, found } = await pageContains(world, String(text))
  expect(contains, `${JSON.stringify(expected)} ${should ? '' : 'not '}in order in the page's ${JSON.stringify(found)}`).toBe(should)
})

// ===========================================================================
// Subjects
// ===========================================================================

Then('the following subjects should exist:', async (world:SpecWorld, table:DataTable) => {
  const spec = await parsed(world)
  const names = spec.subjects?.flatMap(s => [s.name, ...s.subheadings.map(f => `${s.name}: ${f.subheading}`)])
  expect(names).toEqual(table.raw().map(row => row[0]))
})
Then('the spec should parse with a(n) {string} warning', async (world:SpecWorld, type:string) => {
  const { errors, warnings } = await parsed(world)
  expect(errors.map(i => i.message)).toEqual([])
  expect(warnings.map(i => i.type)).toContain(type)
})

// ===========================================================================
// Layers
// ===========================================================================

defineParameterType({ name: 'layergroup', regexp: /behavior|interaction/ })

function layer(world:SpecWorld, name:string, group?:string) {
  config(world, 'layers', [...world.data.config?.layers ?? [], { name, ...group ? { group } : {} }])
}
// "@api" or "api": both name the same layer.
Given('a(n) {string} {layergroup} layer', (world:SpecWorld, name:string, group:string) => layer(world, name, group))
Given('a(n) {string} layer in a(n) {string} group', (world:SpecWorld, name:string, group:string) => layer(world, name, group))
Given('a(n) {string} layer with no group', (world:SpecWorld, name:string) => layer(world, name))
// A table with no header: name | group
Given('the following layers:', (world:SpecWorld, table:DataTable) => table.raw().forEach(([name, group]) => layer(world, name, group)))
Given('no layers are configured', (world:SpecWorld) => config(world, 'layers', []))

// A table with a header row: name, group, and optionally description.
Then('the following layers should exist:', async (world:SpecWorld, table:DataTable) => {
  const [header, ...rows] = table.raw()
  const layers = (await parsed(world)).config?.layers.map(l => header.map(column => (l as any)[column] ?? ''))
  expect(layers).toEqual(rows)
})
Then('the {string} scenario should be in the following layers:', async (world:SpecWorld, name:string, table:DataTable) => {
  expect((await scenario(world, name)).layers).toEqual(table.raw().map(row => row[0]))
})

// ===========================================================================
// Features
// ===========================================================================

/** A Scenario Outline whose examples are n: 1, 2, 3… */
const outline = (world:SpecWorld, name:string, count = 1, tags?:string) => {
  const rows = Array.from({ length: count }, (_, i) => `\n    | ${i + 1} |`).join('')
  add(world, `Scenario Outline: ${name}\n  Examples:\n    | n |${rows}`, tags)
}
Given('a(n) {string} scenario outline with {int} examples', (world:SpecWorld, name:string, count:number) => outline(world, name, count))
Given('a(n) {string} {layer} scenario outline with {int} examples', (world:SpecWorld, name:string, tags:string, count:number) => outline(world, name, count, tags))

// ===========================================================================
// Descriptions
// ===========================================================================

// Its keyword: Feature, Rule, Scenario or Example.
defineParameterType({ name: 'gherkinstructure', regexp: /feature|rule|scenario|example/, transformer: (s:string) => s[0].toUpperCase() + s.slice(1) })

Given('a(n) {string} {gherkinstructure} with the following description text:', (world:SpecWorld, name:string, keyword:string, text:string) => {
  const description = String(text).split('\n').map(line => line && `  ${line}`).join('\n')
  if (keyword !== 'Feature') return add(world, `${keyword}: ${name}\n${description}`)
  world.data.feature = { path: `${name.replace(/:\s*/g, '-')}.feature`, inRule: false }
  write(world, world.data.feature.path, `Feature: ${name}\n${description}\n`)
})

defineParameterType({ name: 'showhide', regexp: /show|hide/ })
Then('the README should show {string} {int} time(s)', async (world:SpecWorld, text:string, int:number) => {
  expect((await output(world)).split(text).length - 1).toBe(int)
})
Then('the README should {showhide} {string}', async (world:SpecWorld, show:string, text:string) => {
  expect((await output(world)).includes(text)).toBe(show === 'show')
})

// ---------------------------------------------------------------------------
// Descriptions: Assets
// ---------------------------------------------------------------------------

// The directory the spec's directory is in, `project`, is made a git repository.
Given('the spec is in a git repository', (world:SpecWorld) => {
  expect(spawnSync('git', ['init', '-q'], { cwd: join(world.data.dir, '..') }).status).toBe(0)
})
Given('the file {string} is a symbolic link to {string}', (world:SpecWorld, path:string, target:string) => {
  mkdirSync(dirname(file(world, path)), { recursive: true })
  symlinkSync(file(world, target), file(world, path))
})
Given('git isn\'t installed', (world:SpecWorld) => { world.data.env = { ...process.env, PATH: join(world.data.root, 'no-git') } })

/**
 * A feature's, rule's or scenario's images, files and links, as the table's rows. A header row names
 * their fields; without one, the rows are `type | uri`.
 */
function expectMedia(media:SpecMedia[], table:DataTable) {
  const raw = table.raw()
  const [header, ...rows] = raw[0][0] === 'type' ? raw : [['type', 'uri'], ...raw]
  expect(media.map(m => header.map(field => (m as any)[field] ?? ''))).toEqual(rows)
}
Then('the {string} scenario should have the following media:', async (world:SpecWorld, name:string, table:DataTable) => {
  expectMedia((await scenario(world, name)).media, table)
})
Then('the image {string} should be the file {string}', async (world:SpecWorld, uri:string, path:string) => {
  const media = (await features(world)).flatMap(f => [...f.scenarios, ...f.rules.flatMap(r => r.scenarios)]).flatMap(s => s.media)
  expect(relative(world.data.dir, media.find(m => m.uri === uri)!.path!)).toBe(path)
})

// ===========================================================================
// CLI
// ===========================================================================

// It runs until it asks a question, which the next steps can answer (see CLI: gherkinspec init).
When('I run {string}', async (world:SpecWorld, command:string) => { await asking(world, command).waiting() })
When('I run {string} with no input', (world:SpecWorld, command:string) => { ran(world, command) })

// Succeeding or passing, or failing.
defineParameterType({ name: 'outcome', regexp: /succeed|pass|fail/, transformer: (s:string) => s !== 'fail' })
Then('the command should {outcome}', (world:SpecWorld, ok:boolean) => expect(ran(world).status).toBe(ok ? 0 : 1))
// The command's output; in @html, Playwright's step: the text on the page.
Then('I should see {string}', async (world:SpecWorld, text:string) => {
  if (world.info.tags.includes('@html')) return world.expectText!(world.page!, text, true)
  const { out, err } = ran(world)
  expect(out + err).toContain(text)
}, 1)
defineParameterType({ name: 'issue', regexp: /warning|error/ })
Then('I should see a(n) {string} {issue}', (world:SpecWorld, type:string, issue:string) => {
  const mark = issue === 'warning' ? '⚠' : '✗'
  expect(ran(world).err.split('\n').filter(line => line.startsWith(mark))).toContainEqual(expect.stringContaining(type))
})
Then('the file {string} {should} contain:', (world:SpecWorld, path:string, should:boolean, text:string) => expect(read(world, path).includes(String(text))).toBe(should))
Then('the file {string} {should} contain {string}', (world:SpecWorld, path:string, should:boolean, text:string) => expect(read(world, path).includes(text)).toBe(should))
Then('the file {string} should begin with {string}', (world:SpecWorld, path:string, text:string) => expect(read(world, path).startsWith(text)).toBe(true))

// ---------------------------------------------------------------------------
// CLI: gherkinspec index
// ---------------------------------------------------------------------------

Given('the index was generated on {string}', async (world:SpecWorld, date:string) => {
  await writeIndex({ file: file(world, '_gherkinspec.yml') })
  write(world, 'README.md', read(world, 'README.md').replace(/generated on \S+/, `generated on ${date}`))
})

When('the index is written', (world:SpecWorld) => index(world, false))
When('the index is checked', (world:SpecWorld) => index(world, true))

Then('the README should contain:', (world:SpecWorld, text:string) => expect(read(world, 'README.md')).toContain(String(text)))
Then('the README should start with:', (world:SpecWorld, text:string) => expect(read(world, 'README.md').startsWith(String(text))).toBe(true))
Then('the README should end with:', (world:SpecWorld, text:string) => expect(read(world, 'README.md').trimEnd().endsWith(String(text).trimEnd())).toBe(true))
Then('the README should not contain {string}', (world:SpecWorld, text:string) => expect(read(world, 'README.md')).not.toContain(text))
Then('there should be no README', (world:SpecWorld) => expect(existsSync(file(world, 'README.md'))).toBe(false))
Then('the check should {outcome}', (world:SpecWorld, ok:boolean) => expect(world.data.checked).toBe(ok))

const today = () => {
  const now = new Date()
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-')
}
Then('the index should be dated today', (world:SpecWorld) => expect(read(world, 'README.md')).toContain(`index generated on ${today()} -->`))
Then('the index should be dated {string}', (world:SpecWorld, date:string) => expect(read(world, 'README.md')).toContain(`index generated on ${date} -->`))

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

Then('the README should {showhide} the layer paragraph', async (world:SpecWorld, show:string) => {
  expect((await readme(world)).includes('This Gherkin Spec addresses application functionality')).toBe(show === 'show')
})
Then('the README should {showhide} the layer list', async (world:SpecWorld, show:string) => {
  expect((await readme(world)).includes('## Layers\n')).toBe(show === 'show')
  expect((await readme(world)).includes('* Behavior\n  * `@api`')).toBe(show === 'show')
})

// ---------------------------------------------------------------------------
// CLI: gherkinspec html
// ---------------------------------------------------------------------------

When('the manual is written', async (world:SpecWorld) => { await manual(world) })
When('the manual is written with its assets copied', async (world:SpecWorld) => { await manual(world, true) })

Then('the file/folder {string} {should} exist', (world:SpecWorld, path:string, should:boolean) => expect(existsSync(file(world, path))).toBe(should))
// Its files, and those in its folders.
Then('the folder {string} should have {int} file(s)', (world:SpecWorld, path:string, count:number) => {
  expect(readdirSync(file(world, path), { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).length).toBe(count)
})

// ---------------------------------------------------------------------------
// CLI: gherkinspec json
// ---------------------------------------------------------------------------

When('the spec is written as JSON', async (world:SpecWorld) => {
  world.data.json = JSON.parse(specJson(await parseSpec(file(world, '_gherkinspec.yml'))))
})

// A value in the JSON, by its path: its keys and array indexes, joined by dots, like "subjects.0.feature.path".
const jsonAt = (world:SpecWorld, path:string) => path.split('.').reduce((at, key) => at?.[key], world.data.json)
Then('the JSON value at {string} should be {string}', (world:SpecWorld, path:string, value:string) => expect(jsonAt(world, path)).toBe(value))
Then('the JSON should have no value at {string}', (world:SpecWorld, path:string) => expect(jsonAt(world, path)).toBeUndefined())

// ---------------------------------------------------------------------------
// CLI: gherkinspec init
// ---------------------------------------------------------------------------

// A project with no spec yet: the scenario's files are from the project's directory.
Given('a new project', (world:SpecWorld) => {
  rmSync(world.data.dir, { recursive: true, force: true })
  world.data.dir = dirname(world.data.dir)
})
Given('a(n) {string} folder', (world:SpecWorld, path:string) => mkdirSync(file(world, path), { recursive: true }))
Given('a package.json named {string}', (world:SpecWorld, name:string) => write(world, 'package.json', JSON.stringify({ name }, null, 2)))

/**
 * A command run with its questions answered as they show: each of clack's questions shows as
 * "◆  question", its lines, and "└", and once answered, as "◇  question". A question with an answer is
 * answered with it; otherwise it waits for the next step, or takes its default, once the steps say so.
 */
type Asking = {
  /** Each question asked, and its default: a text's starting value, a choice's option, or Yes or No. */
  asked:string[][]
  /** Where the questions the next "should ask" checks begin. */
  from:number
  running:boolean
  answers:Map<string, string>
  /** Whether to take the defaults: until the question `until`, or (true) to the end. */
  defaults:boolean|string
  /** Answers the question showing, if it may be. */
  answer():void
  /** Until it waits at a question with no answer, or ends. */
  waiting():Promise<void>
}

function asking(world:SpecWorld, command:string, answers:string[][] = []) {
  const args = command.replace(/^gherkinspec\s*/, '').split(/\s+/).filter(Boolean)
  const child = spawn(process.execPath, [join(__dirname, '../../dist/bin.mjs'), ...args], { cwd: world.data.dir, env: world.data.env })
  let out = '', err = '', from = 0, answering:string|undefined, showing:{ text:string, lines:string[] }|undefined
  let wake = () => {}
  const closed = new Promise<void>(done => child.on('close', status => {
    world.data.run = { status, out, err }
    session.running = false
    done()
  }))
  const session:Asking = {
    asked: [], from: 0, running: true, answers: new Map(answers as [string, string][]), defaults: false,
    answer() {
      if (!showing) return
      const { text, lines } = showing
      const answer = session.answers.get(text)
      if (answer === undefined && !session.defaults) return wake()
      if (session.defaults === text) session.defaults = false
      showing = undefined
      answering = text
      const yesNo = lines.find(line => /^[●○] Yes \/ [●○] No$/.test(line))
      const options = lines.filter(line => /^[●○] /.test(line)).map(line => line.slice(2).replace(/ \(.*\)$/, ''))
      const chosen = lines.findIndex(line => line.startsWith('● '))
      if (yesNo) child.stdin.write(answer === undefined ? '\r' : answer[0].toLowerCase())
      else if (options.length) {
        const to = answer === undefined ? chosen : options.findIndex(option => option.toLowerCase().startsWith(answer.toLowerCase()))
        child.stdin.write('\x1b[B'.repeat((to - chosen + options.length) % options.length) + '\r')
      }
      // A text starts as its default: it's cleared, then typed.
      else child.stdin.write(answer === undefined ? '\r' : '\x7f'.repeat(lines[0].length) + `${answer}\r`)
    },
    waiting: () => Promise.race([closed, new Promise<void>(done => { wake = done; session.answer() })]),
  }
  child.stderr.on('data', chunk => { err += chunk })
  child.stdout.on('data', chunk => {
    out += chunk
    const screen = out.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '')
    if (answering) {
      const done = screen.indexOf(`◇  ${answering}`, from)
      if (done < 0) return
      from = done
      answering = undefined
    }
    const question = !showing && screen.slice(from).match(/◆  (.*)\n((?:│.*\n)*)└/)
    if (!question) return
    from += question.index! + question[0].length
    const lines = question[2].split('\n').map(line => line.replace(/^│ {0,2}/, '').replace(/█$|^_$/, '').trimEnd())
    const yesNo = lines.find(line => /^[●○] Yes \/ [●○] No$/.test(line))
    const chosen = lines.find(line => line.startsWith('● '))
    session.asked.push([question[1], yesNo ? (yesNo.startsWith('●') ? 'Yes' : 'No') : chosen ? chosen.slice(2).replace(/ \(.*\)$/, '') : lines[0]])
    showing = { text: question[1], lines }
    session.answer()
  })
  world.data.asking = session
  return session
}

// Once a command is asking questions, a step that isn't an answer takes the defaults for the rest.
BeforeStep(async (world:SpecWorld) => {
  if (!world.data.asking?.running || /^I answer the ".*" prompt with/.test(world.info.step ?? '')) return
  world.data.asking.defaults = true
  await world.data.asking.waiting()
})

// The questions before it take their defaults; with "", a text is cleared.
When('I answer the {string} prompt with {string}', async (world:SpecWorld, question:string, answer:string) => {
  const session = world.data.asking
  expect(session?.running, `Nothing is asking "${question}"`).toBeTruthy()
  session!.answers.set(question, answer)
  session!.defaults = question
  await session!.waiting()
  const at = session!.asked.findIndex(([q]) => q === question)
  expect(at, `It never asked "${question}"`).toBeGreaterThanOrEqual(0)
  session!.from = at + 1
})

// Each question is answered as it's asked: with its answer in the table (question | answer), or else
// with its default. A choice is answered with its option's label, a yes-or-no question with Yes or No,
// and a text with what's typed over its default.
When('I run {string} answering:', async (world:SpecWorld, command:string, table:DataTable) => {
  const session = asking(world, command, table.raw())
  session.defaults = true
  await session.waiting()
})

// The next questions asked, in order, and their defaults (question | default), from the start or the
// last question answered; the rest take their defaults.
Then('the script should ask:', (world:SpecWorld, table:DataTable) => {
  const { asked, from } = world.data.asking!
  expect(asked.slice(from, from + table.raw().length)).toEqual(table.raw().map(([question, fallback = '']) => [question, fallback]))
})

// ---------------------------------------------------------------------------
// CLI: gherkinspec guide
// ---------------------------------------------------------------------------

/** The guide's files for the scenario's spec, whose index is its README.md, from the spec's directory. */
const guides = (world:SpecWorld) => guideFiles(world.data.dir, world.data.dir, file(world, 'README.md'))

Given('the guide is up to date', (world:SpecWorld) => writeGuideFiles(guides(world)))
// Its first line has its text's hash, so it hasn't been changed since.
Given('a guide from an older gherkinspec', (world:SpecWorld) => {
  const body = 'An older guide\n'
  write(world, 'SPEC_GUIDE.md', `<!-- SPEC_GUIDE.md from gherkinspec v0.1.0 #${createHash('sha256').update(body).digest('hex').slice(0, 8)} -->\n${body}`)
})
Given('a guide that\'s been changed', (world:SpecWorld) => write(world, 'SPEC_GUIDE.md', `${guides(world)[0].text}Changed here\n`))

// ===========================================================================
// Manual
// ===========================================================================

// Where the Index is shown, it's hidden from the App bar.
Given('the Index is hidden', async (world:SpecWorld) => {
  const manual = await page(world)
  if (await manual.locator(parts['Index region']).isVisible()) await manual.locator('nav[aria-label="App bar"] label:visible', { hasText: 'Hide Index' }).click()
  await expect.poll(() => manual.locator(parts['Index region']).isVisible()).toBe(false)
})

// The first subject's description sticks at the top of the screen, in its banner.
Then('the subject\'s description {should} be sticky', async (world:SpecWorld, should:boolean) => {
  const description = (await page(world)).locator('.subject > .banner .banner-subject .description').first()
  await expect.poll(() => description.isVisible()).toBe(true)
  await expect.poll(() => description.evaluate(el => {
    for (let at:Element|null = el; at; at = at.parentElement) if (getComputedStyle(at).position === 'sticky') return true
    return false
  })).toBe(should)
})

// The manual's layout: the first scenario is read, and each part of the screen is outlined and labeled
// with the name steps use for it. The screenshot is compared with the one saved before, or saved, the
// first time: one for each size and theme.
Then('the layout screenshot should match', async (world:SpecWorld) => {
  const manual = await page(world)
  await manual.evaluate(() => { location.hash = document.querySelector('.group')!.id })
  await manual.waitForTimeout(400)
  const outlined:[string, Locator, string][] = [
    ['Manual region', await world.getTarget(manual, 'Manual', 'region'), '#1a7f37'],
    ['Sticky Header region', await world.getTarget(manual, 'Sticky Header', 'region'), '#bf3989'],
    ['Current Background region', await world.getTarget(manual, 'Current Background', 'region'), '#bc4c00'],
    ['Layers', (await world.getTarget(manual, 'Current Scenario', 'region')).locator('h3 .tags'), '#cf222e'],
    ['Index region', await world.getTarget(manual, 'Index', 'region', null, { wait: false }), '#0969da'],
    ['App bar menu', await world.getTarget(manual, 'App bar', 'menu', null, { wait: false }), '#0969da'],
  ]
  // each one's first part on the screen
  const boxes = await Promise.all(outlined.map(async ([name, locator, color]) => ({ name, color, box: await locator.evaluateAll(els => {
    const shown = els.find(el => {
      const box = el.getBoundingClientRect()
      return el.checkVisibility({ visibilityProperty: true }) && box.bottom > 0 && box.top < innerHeight && box.width > 0
    })
    return shown && (({ top, left, right, bottom }) => ({ top, left, right, bottom }))(shown.getBoundingClientRect())
  }) })))
  await manual.evaluate(boxes => {
    const overlay = document.body.appendChild(document.createElement('div'))
    overlay.style.cssText = 'position: fixed; inset: 0; z-index: 1000; pointer-events: none; font: 600 12px/1 system-ui, sans-serif'
    for (const { name, color, box } of boxes) {
      if (!box) continue
      const top = Math.max(box.top, 0) + 2, left = Math.max(box.left, 0) + 2
      // what's beneath the App bar, across the bottom on small screens, doesn't show
      const bar = document.querySelector('nav[aria-label="App bar"]')!.getBoundingClientRect()
      const bottom = name !== 'App bar menu' && bar.top > innerHeight / 2 ? bar.top : innerHeight
      const width = Math.min(box.right, innerWidth) - left - 2, height = Math.min(box.bottom, bottom) - top - 2
      const outline = overlay.appendChild(document.createElement('div'))
      outline.style.cssText = `position: absolute; top: ${top}px; left: ${left}px; width: ${width}px; height: ${height}px; border: 3px solid ${color}; border-radius: 4px`
      const label = outline.appendChild(document.createElement('span'))
      label.textContent = name
      // above the outline where there's room, so it covers nothing in it; or else in a corner: the
      // Manual's at the bottom, since the Sticky Header's label is at its top
      const above = top > 20
      const corner = name === 'Manual region' ? 'bottom: -3px; right: -3px' : `${above ? 'bottom: 100%' : 'top: -3px'}; ${name === 'Layers' ? 'right' : 'left'}: -3px`
      label.style.cssText = `position: absolute; ${corner}; padding: 3px 6px; color: white; background: ${color}; border-radius: ${above ? '4px 4px 0 0' : '4px 0 4px 0'}`
    }
  }, boxes)
  // named for the browser size it's at, and the theme, so the spec's descriptions can show them
  const { width, height } = manual.viewportSize()!
  const device = Object.entries(world.worldConfig.browserSizes as Record<string, string>).find(([, size]) => size === `${width}x${height}`)?.[0] ?? `${width}x${height}`
  const theme = world.info.tags.includes('@dark') ? 'dark' : 'light'
  // (a full path, so QuickPickle adds no tags to it)
  await world.expectScreenshotMatch(manual, world.fullPath(`${world.screenshotDir}/manual-layout-${device}-${theme}.png`))
})

// ---------------------------------------------------------------------------
// Manual: Index
// ---------------------------------------------------------------------------

// In the web page: the Sidebar's width, in CSS pixels.
Then('the Index should be {int} pixels wide', async (world:SpecWorld, width:number) => {
  const sidebar = (await page(world)).getByRole('navigation', { name: 'Index' })
  await expect.poll(async () => Math.round((await sidebar.boundingBox())!.width)).toBe(width)
})

// In the web page: a scenario's at the top of the screen, below what sticks there.
Then('the {string} scenario should be at the top of the screen', async (world:SpecWorld, name:string) => {
  const scenario = (await page(world)).locator('article.scenario').filter({ has: world.page!.locator('h3 .name', { hasText: name }) }).first()
  await expect.poll(() => scenario.evaluate(el => { const top = el.getBoundingClientRect().top; return top > 0 && top < innerHeight / 2 })).toBe(true)
})

// ---------------------------------------------------------------------------
// Manual: Details
// ---------------------------------------------------------------------------

// In the web page: how Gherkin is written.
Then('the {string} heading should be in a fixed-width font', async (world:SpecWorld, name:string) => {
  const font = await (await page(world)).getByRole('heading', { name }).evaluate(el => getComputedStyle(el).fontFamily)
  expect(font).toMatch(/mono/i)
})
Then('the string {string} should be highlighted', async (world:SpecWorld, text:string) => {
  expect(await (await page(world)).locator('.string', { hasText: `"${text}"` }).isVisible()).toBe(true)
})

// ---------------------------------------------------------------------------
// Manual: Layers
// ---------------------------------------------------------------------------

async function background(world:SpecWorld, name:string) {
  const scenario = (await page(world)).locator('article.scenario').filter({ has: world.page!.locator('h3', { hasText: name }) }).first()
  return scenario.evaluate(el => getComputedStyle(el).backgroundColor)
}
// In the web page: whether the scenario has a background color.
Then('the {string} scenario {should} be highlighted', async (world:SpecWorld, name:string, should:boolean) => {
  expect(await background(world, name) !== 'rgba(0, 0, 0, 0)').toBe(should)
})
Then('the {string} scenario should be highlighted like {string}', async (world:SpecWorld, name:string, group:string) => {
  const chip = world.page!.locator(`label.chip:has(#highlight-group-${group})`)
  expect(await background(world, name)).toBe(await chip.evaluate(el => {
    const probe = document.body.appendChild(document.createElement('div'))
    probe.style.background = (el as HTMLElement).style.getPropertyValue('--hue')
    const color = getComputedStyle(probe).backgroundColor
    probe.remove()
    return color
  }))
})
// A rule's entry in the Sidebar.
const ruleEntry = async (world:SpecWorld, name:string) => (await page(world)).locator('nav li.entry')
  .filter({ has: world.page!.locator(':scope > a', { hasText: name }) }).first().evaluate(el => getComputedStyle(el).backgroundColor)
Then('the {string} rule {should} be highlighted in the Index', async (world:SpecWorld, name:string, should:boolean) => {
  expect(await ruleEntry(world, name) !== 'rgba(0, 0, 0, 0)').toBe(should)
})
Then('the {string} scenario should be tagged {string}', async (world:SpecWorld, name:string, tags:string) => {
  const heading = (await page(world)).locator('article.scenario h3').filter({ has: world.page!.locator('.name', { hasText: name }) }).first()
  expect(await heading.evaluate(el => [...el.lastElementChild!.querySelectorAll('.tag')].map(tag => tag.textContent).join(' '))).toBe(tags)
})

// ---------------------------------------------------------------------------
// Manual: Headers
// ---------------------------------------------------------------------------

// Scrolled into the scenario, its name sticks right below its rule's.
Then('the {string} scenario\'s name should stick right below its rule\'s', async (world:SpecWorld, name:string) => {
  const [heading, rule] = await (await page(world)).evaluate(async name => {
    const h3 = [...document.querySelectorAll('article.scenario h3')].find(el => el.querySelector('.name')!.textContent === name)!
    scrollBy(0, 40)
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
    return [h3.getBoundingClientRect().top, h3.closest('.rule')!.querySelector('.rule-line')!.getBoundingClientRect().bottom]
  }, name)
  expect(Math.abs(heading - rule)).toBeLessThan(1)
})

// ---------------------------------------------------------------------------
// Manual: Backgrounds
// ---------------------------------------------------------------------------

// In the web page: the scenario whose rule's Background the pane is showing.
Then('the {string} scenario should be marked', async (world:SpecWorld, name:string) => {
  const scenario = (await page(world)).locator('article.scenario').filter({ has: world.page!.locator('h3 .name', { hasText: name }) }).first()
  await expect.poll(() => scenario.evaluate(el => el.classList.contains('current'))).toBe(true)
})

// In the web page: the divider between the rules' scenarios and their Backgrounds.
Then('the divider should be at {int}%', async (world:SpecWorld, pct:number) => {
  const split = await (await page(world)).evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--split') || '50%')
  expect(split.trim()).toBe(`${pct}%`)
})
Then('every rule\'s scenarios should be the same width', async (world:SpecWorld) => {
  const widths = await (await page(world)).evaluate(() => [...document.querySelectorAll('.rule > section[aria-label="Scenario"]')]
    .filter(el => (el as HTMLElement).offsetParent).map(el => Math.round(el.getBoundingClientRect().width)))
  expect(widths.length).toBeGreaterThan(1)
  expect(new Set(widths).size).toBe(1)
})

// In the web page: where the current Background is, next to the current scenario's name.
async function backgroundBoxes(world:SpecWorld) {
  const manual = await page(world)
  const panel = await (await world.getTarget(manual, 'Current Background', 'region')).evaluate(el => ({
    box: (({ top, bottom, left, right, width, height }) => ({ top, bottom, left, right, width, height }))(el.getBoundingClientRect()),
    line: parseFloat(getComputedStyle(el.querySelector('ol.steps') ?? el).lineHeight),
  }))
  const scenario = await (await world.getTarget(manual, 'Current Scenario', 'region')).locator('h3').evaluate(el => {
    const { top, bottom, left, right, width, height } = el.getBoundingClientRect()
    return { top, bottom, left, right, width, height }
  })
  return { panel: panel.box, scenario, line: panel.line, window: await manual.evaluate(() => innerWidth) }
}
// Above them, it's in their column; beside them, it's past their right edge.
// (not "position", which is web-spec's: "the center", "the top edge")
defineParameterType({ name: 'placement', regexp: /above|beside/ })
Then('the Background should be {placement} the scenarios', async (world:SpecWorld, position:string) => {
  // once the page has followed the scroll
  await expect.poll(async () => {
    const { panel, scenario } = await backgroundBoxes(world)
    return position === 'beside' ? panel.left >= scenario.right : panel.left < scenario.right && panel.right > scenario.left
  }).toBe(true)
})
Then('the Background should be at most {int} lines tall', async (world:SpecWorld, lines:number) => {
  const { panel, line } = await backgroundBoxes(world)
  // its steps, plus the line naming it
  expect(panel.height).toBeLessThanOrEqual((lines + 1) * line + 16)
})
Then('the Background {should} fill the screen', async (world:SpecWorld, should:boolean) => {
  const { panel, window } = await backgroundBoxes(world)
  expect(panel.left === 0 && panel.top === 0 && Math.round(panel.width) === window).toBe(should)
})
// In the web page: the divider beside the scenarios of the rule being read.
When('I press {word} on the divider', async (world:SpecWorld, key:string) => {
  const divider = (await world.getTarget(await page(world), 'Current Rule', 'region')).locator(':scope > .split')
  await divider.focus()
  await divider.press(key)
})
// A rule's Background, however long, adds no room to it: it ends where its scenarios do.
Then('the {string} rule should end with its scenarios', async (world:SpecWorld, name:string) => {
  const rule = (await page(world)).locator('.rule.named').filter({ has: world.page!.locator(':scope > .rule-line', { hasText: name }) })
  const [end, scenarios] = await rule.evaluate(el => [el, el.querySelector(':scope > section[aria-label="Scenario"]')!].map(box => box.getBoundingClientRect().bottom))
  // past them by no more than the last scenario's margin
  expect(end - scenarios).toBeLessThan(30)
})
// The Background of the rule being read says when it has more steps below than fit.
Then('the Background {should} show there\'s more below', async (world:SpecWorld, should:boolean) => {
  const details = (await world.getTarget(await page(world), 'Current Background', 'region')).locator(':scope > details')
  await expect.poll(() => details.evaluate(el => getComputedStyle(el, '::after').content)).toBe(should ? '"↓ more"' : 'none')
})

// In the web page: whether a rule's Background shows.
Then('the {string} rule\'s Background should be {word}', async (world:SpecWorld, name:string, state:string) => {
  const rule = (await page(world)).locator('.rule.named').filter({ has: world.page!.locator(':scope > .rule-line', { hasText: name }) })
  const panel = rule.locator(':scope > section.background')
  // once the page has followed the scroll, and the panel has faded in or out
  const visibility = await panel.evaluate(async el => {
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
    await Promise.all(el.getAnimations().map(a => a.finished))
    return getComputedStyle(el).visibility
  })
  expect(visibility).toBe(state === 'shown' ? 'visible' : 'hidden')
})

// ---------------------------------------------------------------------------
// Manual: Scenario Outlines
// ---------------------------------------------------------------------------

// In the web page: an Examples table too wide for its scenario scrolls in its box, not the page.
Then('the Examples table should scroll sideways in the scenario', async (world:SpecWorld) => {
  const scenario = await world.getTarget(await page(world), 'Current Scenario', 'region')
  const { scrolled, overflow } = await scenario.locator('.table-scroll').evaluate(box => {
    box.scrollLeft = 50
    return { scrolled: box.scrollLeft, overflow: document.documentElement.scrollWidth - innerWidth }
  })
  expect(scrolled).toBe(50)
  expect(overflow).toBeLessThanOrEqual(0)
})
Then('the Examples table should be indented like the steps', async (world:SpecWorld) => {
  const [table, step] = await (await page(world)).evaluate(() => {
    const outline = [...document.querySelectorAll('article.outline')].find(el => el.checkVisibility())!
    return [outline.querySelector('.examples table')!, outline.querySelector('ol.steps > li')!].map(el => el.getBoundingClientRect().left)
  })
  expect(table).toBe(step)
})
