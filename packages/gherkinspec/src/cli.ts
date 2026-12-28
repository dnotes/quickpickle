// The gherkinspec command. `gherkinspec init` begins a spec; `gherkinspec index` writes its index into
// its README, from its _gherkinspec.yml; `gherkinspec guide` keeps the guide to writing it up to date. Other tools can run these commands as their own: run(argv, { name }).
import { cac } from 'cac'
import { existsSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve } from 'node:path'
import { glob } from 'tinyglobby'
import { writeIndex } from './write.js'
import { specJson, writeHtml } from './html.js'
import { parseSpec } from './parse.js'
import { init, type InitOptions } from './init.js'
import { guide } from './guide.js'

const { version } = createRequire(import.meta.url)('../package.json')

/** The spec's file: the one named (or the _gherkinspec.yml in the directory named), or the only one here. */
async function findSpec(cwd:string, name:string, named?:string) {
  if (named) {
    const path = resolve(cwd, named)
    const file = existsSync(path) && statSync(path).isDirectory() ? join(path, '_gherkinspec.yml') : path
    if (!existsSync(file)) throw new Error(`${relative(cwd, file)} not found`)
    return file
  }
  const found = await glob('**/_gherkinspec.yml', { cwd, ignore: ['**/node_modules/**'], absolute: true })
  if (!found.length) throw new Error(`No _gherkinspec.yml here; name one: ${name} index path/to/_gherkinspec.yml`)
  if (found.length > 1) throw new Error(`Several specs here; name one: ${found.map(f => relative(cwd, f)).join(', ')}`)
  return found[0]
}

async function index(name:string, named:string|undefined, opts:{ check?:boolean }) {
  const cwd = process.cwd()
  const file = await findSpec(cwd, name, named)
  const result = await writeIndex({ file, check: opts.check })
  const fromSpec = relative(cwd, join(file, '..'))
  const at = (issue:{ message:string }) => fromSpec ? join(fromSpec, issue.message) : issue.message
  for (const error of result.errors) console.error(`✗ ${at(error)}`)
  for (const warning of result.warnings) console.error(`⚠ ${at(warning)}`)

  const readme = relative(cwd, result.path)
  if (opts.check) {
    if (result.changed) console.error(`${readme} is out of date: run ${name} index`)
    else if (!result.errors.length) console.log(`${readme} is up to date`)
    if (result.changed || result.errors.length) process.exitCode = 1
    return
  }
  console.log(`${result.changed ? 'Wrote' : 'Unchanged'} ${readme}`)
  if (result.errors.length) process.exitCode = 1
}

async function html(name:string, named:string|undefined, opts:{ out?:string, copyAssets?:boolean }) {
  const cwd = process.cwd()
  const file = await findSpec(cwd, name, named)
  const result = await writeHtml({ file, folder: opts.out && resolve(cwd, opts.out), copyAssets: opts.copyAssets })
  const fromSpec = relative(cwd, join(file, '..'))
  const at = (issue:{ message:string }) => fromSpec ? join(fromSpec, issue.message) : issue.message
  for (const error of result.errors) console.error(`✗ ${at(error)}`)
  for (const warning of result.warnings) console.error(`⚠ ${at(warning)}`)

  if (result.errors.length) process.exitCode = 1
  if (!result.written) return
  const page = relative(cwd, result.path!)
  console.log(`${result.changed ? 'Wrote' : 'Unchanged'} ${page}`)
  if (result.copied.length) console.log(`Copied ${result.copied.length} asset${result.copied.length === 1 ? '' : 's'} into ${join(relative(cwd, dirname(result.path!)) || '.', 'assets')}`)
}

async function json(name:string, named:string|undefined, opts:{ out?:string }) {
  const cwd = process.cwd()
  const text = specJson(await parseSpec(await findSpec(cwd, name, named))) + '\n'
  if (!opts.out) return process.stdout.write(text)
  writeFileSync(resolve(cwd, opts.out), text)
  console.log(`Wrote ${opts.out}`)
}

/** Runs one of the commands, printing its error instead of throwing it. */
const action = <T extends any[]>(f:(...args:T) => Promise<unknown>) => async (...args:T) => {
  try { await f(...args) }
  catch (e:any) {
    console.error(`✗ ${e.message}`)
    process.exitCode = 1
  }
}

/**
 * Runs a command: `run(process.argv)`. `name` is the command people typed, for help and messages,
 * when another tool runs these as its own: `run(argv, { name: 'quickpickle spec' })`.
 */
export async function run(argv:string[], { name = 'gherkinspec' }:{ name?:string } = {}) {
  const cli = cac(name)

  cli
    .command('init [dir]', 'Begin a spec: ask where things go, check the project, and write the spec\'s file and its first index (dir: the spec\'s folder)')
    .option('--readme <path>', 'The README its index is written into (default: README.md)')
    .option('--name <name>', 'For a new README, its title: the package\'s name (default: package.json\'s name)')
    .option('--features <path>', 'The features\' folder (default: the spec\'s folder\'s features)')
    .option('--layers <layers>', 'A preset, web, cli, library or ui, or the layers by group: "behavior:api interaction:cli" (default: web)')
    .option('--subject <name>', 'The main subject, which gets a first feature')
    .option('--manual [folder]', 'Write an HTML manual, into this folder (default: the spec\'s folder\'s manual); --no-manual for none')
    .option('--gitignore', 'Add the manual to .gitignore (--no-gitignore: don\'t)')
    .option('--scripts', 'Add scripts to package.json (--no-scripts: don\'t)')
    .option('--guide', 'Write the guide to writing the spec, and link it in AGENTS.md, CLAUDE.md and CONTRIBUTING.md, as gherkinspec guide does (--no-guide: don\'t)')
    .option('-y, --yes', 'Take the defaults for everything not given, and write without asking')
    // Its questions leave stdin open, which would keep the command from ending.
    .action(action((dir:string|undefined, opts:InitOptions) => init(process.cwd(), { ...opts, dir }).finally(() => process.stdin.destroy())))

  cli
    .command('guide [file]', 'Check the guide to writing the spec, SPEC_GUIDE.md, and the sections linking it in AGENTS.md, CLAUDE.md and CONTRIBUTING.md; ask before updating any that isn\'t up to date (file: its _gherkinspec.yml, or a directory with one)')
    .option('--check', 'Write nothing; exit 1 if the guide or a section is out of date')
    .option('-y, --yes', 'Take each question\'s default: update what\'s out of date, but keep a guide that\'s been changed')
    .action(action(async (file:string|undefined, opts:{ check?:boolean, yes?:boolean }) => {
      const cwd = process.cwd()
      try { if (!await guide(cwd, await findSpec(cwd, name, file), opts)) process.exitCode = 1 }
      finally { process.stdin.destroy() }
    }))

  cli
    .command('index [file]', 'Write a spec\'s index into its README (file: its _gherkinspec.yml, or a directory with one)')
    .option('--check', 'Write nothing; exit 1 if the README is out of date or the spec has errors')
    .action(action((file:string|undefined, opts:{ check?:boolean }) => index(name, file, opts)))

  cli
    .command('html [file]', 'Write a spec\'s manual, a web page, into a folder (file: its _gherkinspec.yml, or a directory with one)')
    .option('--out <folder>', 'Write it into this folder, instead of the one the spec\'s html setting names')
    .option('--copy-assets', 'Copy the images and files it shows into the folder, so the folder can be published by itself')
    .action(action((file:string|undefined, opts:{ out?:string, copyAssets?:boolean }) => html(name, file, opts)))

  cli
    .command('json [file]', 'Print a spec as JSON (file: its _gherkinspec.yml, or a directory with one)')
    .option('--out <path>', 'Write it to a file instead')
    .action(action((file:string|undefined, opts:{ out?:string }) => json(name, file, opts)))

  cli.help()
  cli.version(version)
  cli.parse(argv, { run: false })
  if (cli.matchedCommand) await cli.runMatchedCommand()
  else if (!cli.options.help && !cli.options.version) cli.outputHelp()
}
