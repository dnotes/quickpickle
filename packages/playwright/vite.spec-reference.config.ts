import { defineConfig } from 'vite';
import { quickpickle } from 'quickpickle';

// Runs @quickpickle/web-spec against the quick reference steps, to check the spec itself. Use `pnpm test:spec:reference`.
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
      './tests/spec-adapter.steps.ts',
      './tests/spec-reference.steps.ts',
    ],
  },
});
