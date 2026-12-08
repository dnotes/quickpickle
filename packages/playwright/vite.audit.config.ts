import { defineConfig } from 'vite';
import { quickpickle } from 'quickpickle';

// Runs @quickpickle/web-spec with @fails turned off, so that the errors behind those examples can be read,
// because @fails passes on any error.
export default defineConfig({
  plugins: [
    // @ts-ignore
    quickpickle({ failTags: '@no-such-tag', worldConfig: { host: 'https://spec.test', defaultTimeout: 1000, screenshotDir: 'tmp/spec-screenshots' } }),
  ],
  test: {
    testTimeout: 10000,
    include: ['node_modules/@quickpickle/web-spec/spec/**/*.feature.md'],
    exclude: [],
    setupFiles: ['./src/world.ts', './src/actions.steps.ts', './src/outcomes.steps.ts', './tests/spec-adapter.steps.ts'],
  },
});
