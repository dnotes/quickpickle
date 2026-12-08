import { defineConfig } from 'vite';
import { quickpickle } from 'quickpickle';

// Runs @quickpickle/web-spec against this package's steps. Use `pnpm test:spec`,
// or `SPEC_BROWSER=firefox pnpm test:spec` for another browser. The timeout is short because hundreds of its
// examples are meant to fail, and each would wait that long.
export default defineConfig({
  plugins: [
    // @ts-ignore
    quickpickle({ worldConfig: { host: 'https://spec.test', defaultTimeout: 1000, screenshotDir: 'tmp/spec-screenshots', defaultBrowser: process.env.SPEC_BROWSER } }),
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
