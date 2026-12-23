# @quickpickle/cli

QuickPickle's commands. [QuickPickle](https://github.com/dnotes/quickpickle) depends on this
package, and its `quickpickle` command runs it, so you don't need to install it yourself:

```sh
npx quickpickle spec index           # write a GherkinSpec's index into its README
npx quickpickle spec index --check   # in CI: fail if it's out of date
```

`quickpickle spec …` runs the commands of [gherkinspec](https://www.npmjs.com/package/gherkinspec),
which QuickPickle also installs: `quickpickle spec index` is `gherkinspec index`.

Want a shorter command? Make an alias: `alias qp='npx quickpickle'`.

Requires Node 20.19 or later.
