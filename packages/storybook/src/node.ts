import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { globSync } from 'tinyglobby';
import type { Plugin } from 'vite';
import { compileFeature, featureRegex, type CompileOptions } from './compile.js';
import { clearSetupSteps } from './setup.js';

export { compileFeature, featureRegex, type CompileOptions };

export interface QuickPickleStorybookOptions {
  /**
   * Directories in which to look for components, after each feature file's own directory.
   * Relative paths are resolved from `root`.
   */
  componentDir?: string | string[];
  /**
   * The module exporting named decorators for `@decorator:Name` tags.
   * Defaults to a `decorators` module next to the feature file or the component.
   */
  decorators?: string;
  /**
   * Globs for step definition files, relative to `root`. Each file is imported in Node
   * (for setup steps) and in the browser (for runtime steps).
   * @default '**\/*.steps.{js,mjs,ts}'
   */
  steps?: string | string[];
  /** The directory that relative options are resolved from. @default process.cwd() */
  root?: string;
}

const stepsModuleId = 'virtual:quickpickle-storybook/steps';
const resolvedStepsModuleId = '\0' + stepsModuleId;
const stepFileRegex = /\.steps\.(?:[cm]?[jt]sx?)$/;

/** The browser entry of this package, so generated code resolves it from anywhere. */
const runtimeModule = fileURLToPath(new URL('./index.mjs', import.meta.url));

/**
 * The setup step registry is shared by every Storybook in the process (see setup.ts), so compiles
 * are queued process-wide too: one Storybook reloading its step files would otherwise clear the
 * registry while another is compiling. `loaded` records which step files are in the registry.
 */
const shared: { loaded: string; queue: Promise<unknown> } = ((globalThis as any)[Symbol.for('@quickpickle/storybook:compileQueue')] ??= {
  loaded: '',
  queue: Promise.resolve(),
});

/**
 * Shared state for one Storybook: resolved options, and the step files loaded into Node.
 */
class FeatureCompiler {
  readonly root: string;
  readonly componentDirs: string[];
  readonly decorators?: string;
  readonly stepGlobs: string[];

  constructor(options: QuickPickleStorybookOptions = {}) {
    this.root = path.resolve(options.root ?? process.cwd());
    this.componentDirs = [options.componentDir ?? []].flat().map((d) => path.resolve(this.root, d));
    this.decorators = options.decorators && path.resolve(this.root, options.decorators);
    this.stepGlobs = [options.steps ?? '**/*.steps.{js,mjs,ts}'].flat();
  }

  stepFiles(): string[] {
    return globSync(this.stepGlobs, { cwd: this.root, absolute: true, ignore: ['**/node_modules/**', '**/dist/**'] }).sort();
  }

  /** (Re)imports step files into Node whenever any of them has changed, so setup steps are current. */
  async loadSteps(): Promise<void> {
    const files = this.stepFiles();
    const stamp = files.map((f) => `${f}@${fs.statSync(f).mtimeMs}`).join('|');
    if (stamp === shared.loaded) return;
    shared.loaded = ''; // until every file has loaded again
    clearSetupSteps();
    for (const f of files) await import(`${pathToFileURL(f).href}?t=${Date.now()}`);
    shared.loaded = stamp;
  }

  compile(src: string, id: string): Promise<string> {
    const result = shared.queue.then(async () => {
      await this.loadSteps();
      return compileFeature(src, id, {
        componentDirs: this.componentDirs,
        decorators: this.decorators,
        stepsModule: stepsModuleId,
        runtimeModule,
      });
    });
    shared.queue = result.catch(() => {});
    return result;
  }
}

/**
 * Vite plugin that compiles `.feature`, `.feature.md` and `.feature.stories.md` files into Storybook CSF.
 * Usually added for you by the `@quickpickle/storybook` addon.
 */
export function quickpickleStorybook(options: QuickPickleStorybookOptions | FeatureCompiler = {}): Plugin {
  const compiler = options instanceof FeatureCompiler ? options : new FeatureCompiler(options);
  return {
    name: 'quickpickle-storybook',
    enforce: 'pre',
    resolveId(id) {
      if (id === stepsModuleId) return resolvedStepsModuleId;
    },
    load(id) {
      if (id === resolvedStepsModuleId) {
        return compiler.stepFiles().map((f) => `import ${JSON.stringify(f)};`).join('\n') || 'export {};';
      }
    },
    async transform(src, id) {
      const file = id.split('?')[0];
      if (!featureRegex.test(file)) return;
      return { code: await compiler.compile(src, file), map: null };
    },
    configureServer(server) {
      // Step files feed every feature: reload everything when one is added, removed or changed.
      const onStepsChange = (file: string) => {
        if (!stepFileRegex.test(file)) return;
        for (const mod of server.moduleGraph.idToModuleMap.values()) {
          if (mod.id === resolvedStepsModuleId || featureRegex.test(mod.file ?? '')) server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', onStepsChange).on('unlink', onStepsChange).on('change', onStepsChange);
    },
  };
}

/**
 * Storybook indexer for `.feature` and `.feature.md` files. It compiles each file the same way
 * as the Vite plugin, so the sidebar always matches the bundle.
 */
export function featureIndexer(options: QuickPickleStorybookOptions | FeatureCompiler = {}) {
  const compiler = options instanceof FeatureCompiler ? options : new FeatureCompiler(options);
  return {
    test: featureRegex,
    createIndex: async (fileName: string, { makeTitle }: { makeTitle: (userTitle?: string) => string }) => {
      const { loadCsf } = await import('storybook/internal/csf-tools');
      const code = await compiler.compile(fs.readFileSync(fileName, 'utf8'), fileName);
      return loadCsf(code, { fileName, makeTitle }).parse().indexInputs;
    },
  };
}

export { FeatureCompiler };
