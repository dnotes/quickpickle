// The gherkinspec command. `gherkinspec index` writes a spec's index into its README, from its
// _gherkinspec.yml. Other tools can run these commands as their own: run(argv, { name }).
import { cac } from 'cac'
import { existsSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, relative, resolve } from 'node:path'
import { glob } from 'tinyglobby'
import { writeIndex } from './write.js'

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

/**
 * Runs a command: `run(process.argv)`. `name` is the command people typed, for help and messages,
 * when another tool runs these as its own: `run(argv, { name: 'quickpickle spec' })`.
 */
export async function run(argv:string[], { name = 'gherkinspec' }:{ name?:string } = {}) {
  const cli = cac(name)

  cli
    .command('index [file]', 'Write a spec\'s index into its README (file: its _gherkinspec.yml, or a directory with one)')
    .option('--check', 'Write nothing; exit 1 if the README is out of date or the spec has errors')
    .action(async (file:string|undefined, opts:{ check?:boolean }) => {
      try { await index(name, file, opts) }
      catch (e:any) {
        console.error(`✗ ${e.message}`)
        process.exitCode = 1
      }
    })

  cli.help()
  cli.version(version)
  cli.parse(argv, { run: false })
  if (cli.matchedCommand) await cli.runMatchedCommand()
  else if (!cli.options.help && !cli.options.version) cli.outputHelp()
}
