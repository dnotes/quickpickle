import { defineConfig } from 'vite';
import { quickpickle } from 'quickpickle';

// Runs @quickpickle/web-spec against this package's steps. The package doesn't conform yet, so this
// isn't part of `pnpm test`. Use `pnpm test:spec`.
export default defineConfig({
  plugins: [
    // @ts-ignore
    quickpickle({ worldConfig: { screenshotDir: 'tmp/spec-screenshots' } }),
  ],
  test: {
    testTimeout: 10000,
    include: [
      'node_modules/@quickpickle/web-spec/spec/**/*.feature.md',
    ],
    exclude: [],
    setupFiles: [
      './src/world.ts',
      './src/actions.steps.ts',
      './src/outcomes.steps.ts',
      './tests/spec-adapter.steps.ts',
    ],
  },
});
