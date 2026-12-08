import { defineConfig } from 'vitest/config'
import { quickpickle } from 'quickpickle'

// Runs the whole spec against a library whose every step does nothing. See test/no-op.test.js.
export default defineConfig({
  plugins: [quickpickle({})],
  test: {
    include: ['spec/**/*.feature.md'],
    setupFiles: ['./test/no-op/no-op.steps.js'],
  },
})
