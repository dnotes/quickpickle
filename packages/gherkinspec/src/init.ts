// `gherkinspec init` begins a spec: it asks where things go, checks the project, shows what it will
// write, and writes the spec's file, the first index, and whatever else was asked for. Each question
// has an option, and only what the options leave out is asked; `yes` takes every default.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join, matchesGlob, relative, resolve, sep } from 'node:path'
import { glob } from 'tinyglobby'
import * as clack from '@clack/prompts'
import { LAYER_GROUPS, parseSpecConfig, type LayerGroup } from './config.js'
import { parseSpec } from './parse.js'
import { END_MARKER, writeIndex } from './write.js'
import { writeHtml } from './html.js'
import { guideFiles, template, writeGuideFiles } from './guide.js'

export type InitOptions = {
  /** The spec's folder. Default: docs/spec if there's a docs folder, or else doc/spec. */
  dir?:string
  /** The README its index is written into. Default: README.md, here. */
  readme?:string
  /** For a new README, its title: the package's name. Default: package.json's name, which isn't asked. */
  name?:string
  /** The features' folder. Default: the spec's folder's features. */
  features?:string
  /** A preset (web, cli, library, ui) or the layers themselves, by group: `behavior:api interaction:desktop,mobile`. */
  layers?:string
  /** The main subject, which gets a first feature. Default: none. */
  subject?:string
  /** The manual's folder, or true for the default; false or '' for none. Default: the spec's folder's manual. */
  manual?:string|boolean
  /** Whether to add the manual to .gitignore, scripts to package.json, and the guide to writing the spec (see guide.ts). */
  gitignore?:boolean
  scripts?:boolean
  guide?:boolean
  /** Take the defaults for everything not given. */
  yes?:boolean
}

const PRESETS:Record<string, [string, string]> = {
  web: ['Web app', 'behavior:api interaction:desktop,mobile'],
  cli: ['CLI tool', 'behavior:api interaction:cli'],
  library: ['Library', 'behavior:api'],
  ui: ['UI only', 'interaction:ui'],
  custom: ['Custom', ''],
}
const NO_ANSWERS = 'run gherkinspec init --yes to take the defaults, or give its answers as options (see --help)'

/** A path as written in the spec's file, from `from`, with forward slashes. */
const posix = (from:string, to:string) => relative(from, to).split(sep).join('/') || '.'

/**
 * Begins a spec in `cwd`, asking what the options leave out on `input`, and telling what it does on
 * `output`. Throws when it can't: a spec is already here, or a question has no answer.
 */
export async function init(cwd:string, opts:InitOptions = {}, input:NodeJS.ReadableStream = process.stdin, output:NodeJS.WritableStream = process.stdout) {
  const io = { input: input as any, output: output as any }
  const say = (line:string) => clack.log.message(line, io)
  const warn = (line:string) => clack.log.warn(line, io)

  // Never over a spec that's already here.
  const existing = await glob('**/_gherkinspec.yml', { cwd, ignore: ['**/node_modules/**'] })
  if (existing.length) throw new Error(`There's a spec here already: ${existing[0]}. Run gherkinspec index to write its index.`)

  // Each question is asked with clack, which reads keys from a terminal, or from whatever is piped in;
  // when that ends with questions left, or the question is canceled, init stops, having written nothing.
  const ended = new Promise<void>(done => input.once('end', done))
  const answer = async <T>(question:string, prompt:Promise<T|symbol>):Promise<Exclude<T, symbol>> => {
    const unanswered = ended.then(() => { output.write('\x1b[?25h'); throw new Error(`No answer to "${question}": ${NO_ANSWERS}`) })
    unanswered.catch(() => {}) // once this is answered, the input's end doesn't matter
    const value = await Promise.race([prompt, unanswered])
    if (clack.isCancel(value)) throw new Error('Canceled: nothing was written.')
    return value as Exclude<T, symbol>
  }
  // A text answer starts as its default, to be kept, changed or cleared; cleared, it's the default
  // again, unless `clearable`.
  const ask = async (question:string, fallback:string, given?:string, clearable = false) => {
    if (given !== undefined) return given
    if (opts.yes) return fallback
    const value = (await answer(question, clack.text({ message: question, initialValue: fallback, ...io })) ?? '').trim()
    return value || clearable ? value : fallback
  }
  const confirm = async (question:string, fallback:boolean, given?:boolean) => {
    if (given !== undefined) return given
    if (opts.yes) return fallback
    return answer(question, clack.confirm({ message: question, initialValue: fallback, ...io }))
  }

  clack.intro('gherkinspec init', io)
  const [major, minor] = process.versions.node.split('.').map(Number)
  if (major < 20 || (major === 20 && minor < 19)) warn(`gherkinspec needs Node 20.19 or later; this is ${process.versions.node}`)
  const pkgPath = join(cwd, 'package.json')
  const pkg = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')) : undefined
  const deps = { ...pkg?.dependencies, ...pkg?.devDependencies }
  if (pkg && !deps.gherkinspec && !deps.quickpickle) warn('gherkinspec isn\'t in package.json: npm i -D gherkinspec')

  // The spec
  const dir = resolve(cwd, await ask('Spec folder', existsSync(join(cwd, 'docs')) ? 'docs/spec' : 'doc/spec', opts.dir))
  const readme = resolve(cwd, await ask('Markdown file for the index', 'README.md', opts.readme))
  // A new README's title is the package's name, asked only when package.json doesn't say.
  const newReadme = !existsSync(readme)
  const name = newReadme ? opts.name ?? pkg?.name ?? await ask('Package name', '') : ''
  const features = resolve(cwd, await ask('Features folder', posix(cwd, join(dir, 'features')), opts.features))
  // The manual: cleared, there's none.
  const manualDefault = posix(cwd, join(dir, 'manual'))
  const manualPath = opts.manual === false ? '' : typeof opts.manual === 'string' ? opts.manual : opts.manual ? manualDefault : await ask('Manual folder', manualDefault, undefined, true)
  const manual = manualPath ? resolve(cwd, manualPath) : undefined

  // Layers, from a preset or by group (`behavior:api interaction:desktop,mobile`)
  const preset = opts.layers === undefined
    ? opts.yes ? 'web' : await answer('Layers', clack.select({
      message: 'Layers',
      options: Object.entries(PRESETS).map(([value, [label, layers]]) => ({ value, label, hint: layers.replace(/\w+:/g, '').replace(/[ ,]+/g, ', ') || undefined })),
      ...io,
    }))
    : opts.layers.includes(':') ? undefined : Object.keys(PRESETS).find(key => key.startsWith(opts.layers!.toLowerCase()))
  if (opts.layers !== undefined && !opts.layers.includes(':') && !preset) throw new Error(`No layers preset "${opts.layers}": choose ${Object.keys(PRESETS).join(', ')}`)
  const layerText = preset === undefined ? opts.layers! : preset === 'custom' ? await ask('Custom layers', PRESETS.web[1]) : PRESETS[preset][1]
  const groups = Object.keys(LAYER_GROUPS) as LayerGroup[]
  const layers = layerText.split(/\s+/).filter(Boolean).flatMap(entry => {
    const [group, names = ''] = entry.split(':')
    const found = groups.find(g => g.startsWith(group.toLowerCase()))
    if (!found || !names) throw new Error(`Layers are written by group, one of ${groups.join(', ')}: behavior:api interaction:desktop,mobile (not "${entry}")`)
    return names.split(',').filter(Boolean).map(name => ({ name: name.replace(/^@/, ''), group: found }))
  })

  // The project
  const git = (() => { for (let at = cwd; ; at = dirname(at)) { if (existsSync(join(at, '.git'))) return at; if (dirname(at) === at) return undefined } })()
  const gitignorePath = join(git ?? cwd, '.gitignore')
  const ignored = manual && (git
    ? spawnSync('git', ['check-ignore', '-q', posix(git, join(manual, 'index.html'))], { cwd: git }).status === 0
    : existsSync(gitignorePath) && readFileSync(gitignorePath, 'utf8').split('\n').some(line => line.trim().replace(/^\/|\/$/g, '') === posix(cwd, manual!)))
  const addIgnore = !!manual && !ignored && (git || existsSync(gitignorePath)) && await confirm(`Add ${posix(git ?? cwd, manual)} to .gitignore?`, true, opts.gitignore)
  const scripts = Object.entries({
    spec: 'gherkinspec index',
    'spec:check': 'gherkinspec index --check',
    ...manual ? { manual: 'gherkinspec html' } : {},
  }).filter(([name]) => !pkg?.scripts?.[name])
  const addScripts = !!pkg && !!scripts.length && await confirm(`Add ${scripts.map(([name]) => `"${name}"`).join(', ')} to package.json's scripts?`, true, opts.scripts)
  // The guide to writing the spec, and the sections linking it, as `gherkinspec guide` writes them.
  const addGuide = await confirm('Write the guide for agents and contributors?', false, opts.guide)
  const subject = await ask('Main subject', '', opts.subject)

  // The spec's file
  const yml = [
    '# This app\'s GherkinSpec: https://www.npmjs.com/package/gherkinspec',
    `readme: ${posix(dir, readme)}`,
    ...manual ? [`html: ${posix(dir, manual)}`] : [],
    `features: ${posix(dir, features)}/**/*.feature`,
    ...layers.length ? ['layers:', ...layers.map(l => `  - { name: ${l.name}, group: ${l.group} }`)] : ['layers: []'],
    ...subject ? ['subjects:', `  - ${subject}`] : ['subjects: []'],
    '',
  ].join('\n')
  const file = join(dir, '_gherkinspec.yml')
  parseSpecConfig(yml, posix(cwd, file))

  // What's here already
  say(git ? `Images and files the spec links must be in the git repository, ${posix(cwd, git)}` : `Not in a git repository: images and files the spec links must be in ${posix(cwd, dir)}`)
  const spec = existsSync(features) ? await parseSpec(file, yml) : undefined
  if (spec) {
    const found = await glob(['**/*.feature', '**/*.feature.md'], { cwd: features, ignore: ['**/node_modules/**'] })
    const counts = new Map<string, number>()
    for (const issue of [...spec.errors, ...spec.warnings]) counts.set(issue.type, (counts.get(issue.type) ?? 0) + 1)
    const missed = (await glob(['**/*.feature', '**/*.feature.md'], { cwd, ignore: ['**/node_modules/**'], absolute: true }))
      .filter(path => relative(features, path).startsWith('..') || path.endsWith('.md')).length
    say(`${found.length} feature file${found.length === 1 ? '' : 's'} in ${posix(cwd, features)}${counts.size ? `: ${[...counts].map(([type, n]) => `${n} ${type}`).join(', ')}` : ''}`)
    if (missed) warn(`${missed} feature file${missed === 1 ? ' isn\'t' : 's aren\'t'} in the spec's features, ${posix(cwd, features)}/**/*.feature`)
    if (counts.size) say('Run gherkinspec index to see them.')
  }
  const readmeText = existsSync(readme) ? readFileSync(readme, 'utf8') : undefined
  if (readmeText === undefined) say(`${posix(cwd, readme)} will be written, with the index`)
  else if (readmeText.includes(END_MARKER)) say(`${posix(cwd, readme)} has an index: it's written between its markers`)
  else say(`${posix(cwd, readme)} has no index yet: it's written at the end`)
  if (manual && existsSync(manual) && readdirSync(manual).length && !existsSync(join(manual, 'index.html'))) warn(`${posix(cwd, manual)} isn't empty, and isn't a manual: gherkinspec won't write there`)

  // QuickPickle, if it runs the tests: whether it knows the spec, and finds its features.
  const vitest = ['vitest.config.ts', 'vitest.config.mts', 'vitest.config.js', 'vitest.config.mjs', 'vite.config.ts', 'vite.config.mts', 'vite.config.js', 'vite.config.mjs'].map(f => join(cwd, f)).find(existsSync)
  const vitestText = vitest ? readFileSync(vitest, 'utf8') : ''
  const quickpickle = /quickpickle/.test(vitestText)
  if (quickpickle) {
    const named = vitestText.match(/gherkinspec:\s*['"`]([^'"`]+)/)?.[1]
    if (!named) say(`Add this to quickpickle's options in ${posix(cwd, vitest!)}: gherkinspec: '${posix(cwd, file)}'`)
    else if (resolve(cwd, named) !== file) warn(`${posix(cwd, vitest!)} names another spec: gherkinspec: '${named}'`)
    const include = vitestText.match(/include:\s*\[([^\]]*)\]/)?.[1].match(/['"`]([^'"`]+)['"`]/g)?.map(s => s.slice(1, -1)) ?? []
    if (!include.some(pattern => matchesGlob(posix(cwd, join(features, 'x.feature')), pattern))) warn(`${posix(cwd, vitest!)}'s include doesn't find the spec's features: add '${posix(cwd, features)}/**/*.feature'`)
  }

  // What it will write, then writing it.
  // A first feature for the main subject, unless it has one.
  const hasFeature = spec?.subjects.some(s => s.feature && s.name.toLowerCase() === subject.toLowerCase())
  const subjectFile = subject && !hasFeature && join(features, `${subject.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-001.feature`)
  const writes = [
    `${posix(cwd, file)} (new)`,
    `${posix(cwd, readme)}${readmeText === undefined ? ' (new)' : ''}`,
    ...subjectFile ? [`${posix(cwd, subjectFile)} (new)`] : [],
    ...manual ? [`${posix(cwd, manual)}/`] : [],
    ...addIgnore ? ['.gitignore'] : [],
    ...addScripts ? ['package.json'] : [],
    ...addGuide ? guideFiles(cwd, dir, readme).filter(f => f.state === 'missing' || f.state === 'older').map(f => posix(cwd, f.path)) : [],
  ]
  clack.note(yml.trimEnd(), posix(cwd, file), io)
  say(`It writes: ${writes.join(', ')}`)
  if (!await confirm('Write these?', true, opts.yes || undefined)) return clack.outro('Nothing was written.', io)

  mkdirSync(features, { recursive: true })
  mkdirSync(dir, { recursive: true })
  writeFileSync(file, yml)
  if (readmeText === undefined) { mkdirSync(dirname(readme), { recursive: true }); writeFileSync(readme, template('readme.md', { name, description: pkg?.description })) }
  if (subjectFile) writeFileSync(subjectFile, template('subject.feature', {
    subject,
    layers: layers.map((l, i) => ({ name: l.name, scenario: i ? `...with @${l.name}` : `The first rule about ${subject}` })),
  }))
  if (addIgnore) {
    const text = existsSync(gitignorePath) ? readFileSync(gitignorePath, 'utf8') : ''
    writeFileSync(gitignorePath, `${text}${text && !text.endsWith('\n') ? '\n' : ''}/${posix(git ?? cwd, manual!)}/\n`)
  }
  if (addScripts) {
    const indent = readFileSync(pkgPath, 'utf8').match(/^[ \t]+(?=")/m)?.[0] ?? '  '
    writeFileSync(pkgPath, JSON.stringify({ ...pkg, scripts: { ...pkg.scripts, ...Object.fromEntries(scripts) } }, null, indent) + '\n')
  }
  if (addGuide) writeGuideFiles(guideFiles(cwd, dir, readme))

  const result = await writeIndex({ file })
  for (const error of result.errors) clack.log.error(error.message, io)
  for (const warning of result.warnings) warn(warning.message)
  clack.log.success(`Wrote ${writes.map(w => w.replace(/ \(new\)$/, '')).filter(w => !w.endsWith('/')).join(', ')}`, io)
  if (manual) {
    const html = await writeHtml({ file })
    if (html.written) clack.log.success(`Wrote ${posix(cwd, html.path!)}`, io)
    else for (const error of html.errors) clack.log.error(error.message, io)
  }
  clack.note(template('next.txt', { quickpickle }).trimEnd(), 'Next', io)
  clack.outro('The spec is begun.', io)
}
