import { defineWorkspace, defineProject } from 'vitest/config';

export default defineWorkspace([
  {
    extends: './vite.config.ts',
    test: {
      name: 'features',
      include : [ 'tests/*.feature' ],
      setupFiles: [ 'tests/tests.steps.ts' ],
    },
  },
  {
    extends: './vite.config.ts',
    test: {
      name: 'hooks',
      include : [ 'tests/hooks/*.feature' ],
      setupFiles: [ 'tests/tests.steps.ts','tests/hooks/hooks.steps.ts' ],
    },
  },
  {
    extends: './vite.config.ts',
    test: {
      name: 'isolate',
      include : [ 'tests/isolate/*.feature' ],
      setupFiles: [ 'tests/isolate/isolate.steps.ts' ],
      // Run all feature files in one module context, so the setup file re-runs
      isolate: false,
      pool: 'forks',
      poolOptions: { forks: { singleFork: true } },
      fileParallelism: false,
    },
  },
  {
    extends: './vite.config.ts',
    test: {
      name: 'param-order',
      include : [ 'tests/param-order/*.feature' ],
      setupFiles: [ 'tests/param-order/steps.ts', 'tests/param-order/parameters.ts' ],
    },
  },
  {
    extends: './vite.config.ts',
    test: {
      name: 'cucumber-style',
      include : [ 'tests/cucumber-style/*.feature' ],
      setupFiles: [ 'tests/cucumber-style/cucumber-style.steps.ts' ],
      // @ts-ignore
      quickpickle: { stepStyle: 'cucumber' },
    },
  },
  {
    extends: './vite.config.ts',
    test: {
      name: 'identities',
      include : [ 'tests/identities/*.feature' ],
      setupFiles: [ 'tests/identities/identities.steps.ts' ],
    },
  },
  {
    test: {
      name: 'unit',
      include : [ './tests/*.test.ts' ],
    }
  },
])
