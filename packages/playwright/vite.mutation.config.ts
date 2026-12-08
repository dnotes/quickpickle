import { defineConfig } from 'vite';
import { quickpickle } from 'quickpickle';

// Runs @quickpickle/web-spec with one step broken. Use `pnpm test:mutation`, which sets the variables.
export default defineConfig({
  plugins: [
    {
      name: 'mutate-steps',
      enforce: 'pre',
      transform(code:string, id:string) {
        if (!/src\/(actions|outcomes)\.steps\.ts$/.test(id)) return
        return `import { mutate as __mutate } from ${JSON.stringify(new URL('./tests/mutation/mutate.ts', import.meta.url).pathname)};\n`
          + code.replace("withStepStyle('world')", "__mutate(withStepStyle('world'))")
      },
    },
    // @ts-ignore
    quickpickle({ worldConfig: { host: 'https://spec.test', defaultTimeout: 1000, screenshotDir: process.env.MUTATION_SCREENSHOTS ?? 'tmp/mutation-screenshots' } }),
  ],
  test: {
    testTimeout: 10000,
    include: ['node_modules/@quickpickle/web-spec/spec/**/*.feature.md'],
    exclude: [],
    setupFiles: ['./src/world.ts', './src/actions.steps.ts', './src/outcomes.steps.ts', './tests/spec-adapter.steps.ts'],
  },
});
