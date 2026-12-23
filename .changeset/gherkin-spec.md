---
"quickpickle": minor
"@quickpickle/cli": minor
---

- Add GherkinSpec support (see the new gherkinspec package): QuickPickle's `gherkinspec` setting names a spec's `_gherkinspec.yml`, and its layers are exploded like `explodeTags`, so each scenario runs once in each of its layers.
- Add `@quickpickle/cli`, QuickPickle's commands. QuickPickle depends on it, and its new `quickpickle` command runs it, so `npx quickpickle …` works anywhere. Its versions are released together with QuickPickle's. It needs Node 20.19 or later.
- `quickpickle spec …` runs gherkinspec's commands: `quickpickle spec index` writes a spec's index into its README.
- Export `resolveQuickPickleConfig()`, which resolves QuickPickle's config as the plugin does.
