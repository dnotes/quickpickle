import { defineConfig } from 'vite';
import { quickpickle } from 'quickpickle';

// Runs the features for the deprecated steps from before 2.0, loaded alongside the standard ones.
export default defineConfig({
  plugins: [
    // @ts-ignore
    quickpickle({ failTags: ['fails', 'should-fail'], worldConfig: { host: 'about:blank', screenshotDir: 'tmp/previous-screenshots' } }),
  ],
  test: {
    name: 'previous',
    testTimeout: 10000,
    include: [
      'tests/previous/*.feature'
    ],
    setupFiles: [
      './src/world.ts',
      './src/actions.steps.ts',
      './src/outcomes.steps.ts',
      './src/actions.previous.ts',
      './src/outcomes.previous.ts',
      './tests/playwright.steps.ts'
    ],
  },
});
