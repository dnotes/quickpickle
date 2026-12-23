#!/usr/bin/env node
// The `quickpickle` command: QuickPickle's commands are in @quickpickle/cli, a dependency of this
// package, so `npx quickpickle spec index` works with nothing installed.
let cli
try {
  cli = await import('@quickpickle/cli')
}
catch (e) {
  if (e?.code !== 'ERR_MODULE_NOT_FOUND' || !String(e.message).includes('@quickpickle/cli')) throw e
  console.error('✗ QuickPickle\'s commands are in @quickpickle/cli, which isn\'t installed: npm i -D @quickpickle/cli')
  process.exit(1)
}
await cli.run(process.argv)
