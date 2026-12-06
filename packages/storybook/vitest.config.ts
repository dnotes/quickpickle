import path from 'node:path';
import { defineConfig } from 'vitest/config';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

// The test Storybooks, one per framework, in tests/features/<framework>/.storybook.
const frameworks = ['svelte', 'vue', 'react'];

export default defineConfig({
  test: {
    projects: [
      // Unit tests for the compiler, in Node.
      {
        test: {
          name: 'unit',
          include: ['tests/**/*.test.ts'],
        },
      },
      // Every story in each test Storybook (hand-written CSF and feature files alike), run as a
      // Vitest test in a headless browser, without starting Storybook.
      ...frameworks.map((framework) => ({
        extends: `./tests/features/${framework}/vite.config.js`,
        plugins: [
          storybookTest({ configDir: path.join(__dirname, 'tests/features', framework, '.storybook') }),
        ],
        test: {
          name: `stories:${framework}`,
          browser: {
            enabled: true,
            headless: true,
            provider: 'playwright',
            instances: [{ browser: 'chromium' as const }],
          },
        },
      })),
    ],
  },
});
