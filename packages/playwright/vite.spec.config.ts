import { defineConfig } from 'vite';
import { quickpickle } from 'quickpickle';

// Runs @quickpickle/web-spec against this package's steps. Use `pnpm test:spec`.
export default defineConfig({
  plugins: [
    // @ts-ignore
    quickpickle({ worldConfig: { host: 'https://spec.test', screenshotDir: 'tmp/spec-screenshots' } }),
  ],
  test: {
    name: 'spec',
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
