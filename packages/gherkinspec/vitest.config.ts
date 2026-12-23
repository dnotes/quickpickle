import { defineConfig } from 'vitest/config'
import { quickpickle } from 'quickpickle'

// gherkinspec's spec is a GherkinSpec (spec/_gherkinspec.yml), run by QuickPickle: each scenario
// once in each of its layers. Its @cli scenarios run the built command, so `pnpm build` first.
export default defineConfig({
  plugins: [quickpickle({ gherkinspec: 'spec/_gherkinspec.yml', stepTimeout: 20000 })],
  test: {
    include: ['spec/features/**/*.feature'],
    setupFiles: ['spec/support/steps.ts'],
  },
})
