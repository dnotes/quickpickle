import path from 'node:path';
import { FeatureCompiler, featureIndexer, quickpickleStorybook, type QuickPickleStorybookOptions } from './node.js';

/**
 * The Storybook preset for `@quickpickle/storybook`:
 *
 * ```js
 * // .storybook/main.js
 * export default {
 *   stories: ['../src/**\/*.feature', '../src/**\/*.feature.md'],
 *   addons: ['@quickpickle/storybook'],
 * };
 * ```
 *
 * Options are passed with `{ name: '@quickpickle/storybook', options: { ... } }`,
 * and relative paths in them are resolved from the `.storybook` directory, like `stories`.
 */

interface PresetOptions extends QuickPickleStorybookOptions {
  configDir: string;
  presets: { apply: (name: string, config?: any, options?: any) => Promise<any> };
}

// One compiler per Storybook, shared by the indexer and the Vite plugin.
const compilers = new Map<string, Promise<FeatureCompiler>>();

function getCompiler(options: PresetOptions): Promise<FeatureCompiler> {
  const key = path.resolve(options.configDir);
  if (!compilers.has(key)) compilers.set(key, createCompiler(options));
  return compilers.get(key)!;
}

async function createCompiler(options: PresetOptions): Promise<FeatureCompiler> {
  const configDir = path.resolve(options.configDir);
  let steps = options.steps;
  // By default, look for step files under every directory that `stories` loads feature files from.
  if (!steps) {
    const stories: any[] = await options.presets.apply('stories', [], options);
    const dirs = stories
      .map((s) => (typeof s === 'string' ? s : path.join(s.directory ?? '.', s.files ?? '')))
      .filter((s) => s.includes('.feature'))
      .map((s) => s.split(/[\\/]/).filter((_, i, parts) => !parts.slice(0, i + 1).some((p) => /[*?{}[\]()!]/.test(p))).join('/'));
    steps = [...new Set(dirs)].map((d) => path.join(path.resolve(configDir, d), '**/*.steps.{js,mjs,ts}'));
  }
  return new FeatureCompiler({
    root: configDir,
    componentDir: options.componentDir,
    decorators: options.decorators,
    steps: [steps].flat().map((s) => path.isAbsolute(s) ? path.relative(configDir, s) : s),
  });
}

export const experimental_indexers = async (existing: any[] = [], options: PresetOptions) => {
  return [featureIndexer(await getCompiler(options)), ...existing];
};

export const viteFinal = async (config: any, options: PresetOptions) => {
  config.plugins = [quickpickleStorybook(await getCompiler(options)), ...(config.plugins ?? [])];
  // Compiled feature files and step files import this package's browser runtime, but Vite can't
  // see that until it transforms them, mid-run. Pre-bundling the runtime's dependencies up front
  // stops Vite from discovering them late and reloading the page, which can load a second copy of
  // frameworks like React. They're nested under this package, since projects may not list them.
  config.optimizeDeps = {
    ...config.optimizeDeps,
    include: [
      ...(config.optimizeDeps?.include ?? []),
      '@quickpickle/storybook > quickpickle',
      '@quickpickle/storybook > @cucumber/cucumber-expressions',
    ],
  };
  return config;
};
