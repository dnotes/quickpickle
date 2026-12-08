import { defineConfig } from 'vite';
import { quickpickle } from 'quickpickle';

// `pnpm test` runs all three projects, so that arguments like -t reach all of them:
// this package's own features, @quickpickle/web-spec, and the steps from before 2.0.
// @ts-ignore
export default defineConfig({
  test: {
    projects: [
      {
        plugins: [
          // @ts-ignore
          quickpickle({
            failTags: ['fails', 'should-fail'],
            explodeTags: [
              ['nojs','js'],
              ['chromium','firefox','webkit'],
              ['mobile','tablet','desktop','widescreen'],
            ],
            worldConfig: {
              slowMoMs: 500,
            }
          }),
        ],
        test: {
          name: 'steps',
          testTimeout: 10000,
          include: [
            'tests/*.feature'
          ],
          setupFiles: [
            './src/world.ts',
            './src/actions.steps.ts',
            './src/outcomes.steps.ts',
            './tests/playwright.steps.ts'
          ],
        },
      },
      './vite.spec.config.ts',
      './vite.previous.config.ts',
    ],
  },
});
