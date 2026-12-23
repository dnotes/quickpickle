// QuickPickle's commands, which the quickpickle package's `quickpickle` command runs.
// `quickpickle spec …` runs gherkinspec's commands: `quickpickle spec index` is `gherkinspec index`.
import { cac } from 'cac'
import { createRequire } from 'node:module'
import { run as gherkinspec } from 'gherkinspec'

const { version } = createRequire(import.meta.url)('../package.json')

/** Runs a command: `run(process.argv)`. */
export async function run(argv:string[]) {
  if (argv[2] === 'spec') return gherkinspec([argv[0], argv[1], ...argv.slice(3)], { name: 'quickpickle spec' })

  const cli = cac('quickpickle')

  // Only for --help: `spec` is handled above.
  cli.command('spec [...command]', 'gherkinspec\'s commands, for a GherkinSpec: quickpickle spec index, … (quickpickle spec --help)')

  cli.help()
  cli.version(version)
  cli.parse(argv, { run: false })
  if (!cli.options.help && !cli.options.version) cli.outputHelp()
}
