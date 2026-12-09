import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { parseGherkin, getStepType, DataTable, DocString } from 'quickpickle';
import type { Background, Examples, Feature, Rule, Scenario, Step, Tag } from '@cucumber/messages';
import { findSetupStep, newDraft, type StoryDraft } from './setup.js';
import type { RuntimeStep } from './runtime.js';

/** Matches `.feature`, `.feature.md` and `.feature.stories.md` files. */
export const featureRegex = /\.feature(?:\.stories)?(?:\.md)?$/;

export interface CompileOptions {
  /** Directories in which to look for the component, after the feature file's own directory. */
  componentDirs?: string[];
  /** The module that exports named decorators, for `@decorator:Name` tags. */
  decorators?: string;
  /** The module that registers runtime step definitions; imported by every compiled feature. */
  stepsModule?: string;
  /** The module that exports `runScenario`. */
  runtimeModule?: string;
}

/** Optional front matter in a `.feature.md` file. */
interface FrontMatter {
  /** Story title; defaults to the Feature name. */
  title?: string;
  /** Component path, relative to the feature file, or a name to look up. Defaults to the file name. */
  component?: string;
  /** Decorators applied to every story, like a Feature-level `@decorator:Name` tag. */
  decorators?: string[];
}

const componentExtensions = ['.svelte', '.vue', '.tsx', '.jsx', '.ts', '.js'];
const moduleExtensions = ['.ts', '.tsx', '.js', '.jsx', '.mjs'];
const layouts = ['centered', 'fullscreen', 'padded'];

class CompileError extends Error {
  constructor(id: string, line: number | undefined, message: string) {
    super(`${id}${line ? `:${line}` : ''}\n${message}`);
    this.name = 'QuickPickleStorybookError';
  }
}

/**
 * Compiles a Gherkin feature file (classic `.feature` or Markdown `.feature.md`)
 * into a Storybook CSF module.
 *
 * - Leading Context steps ("Given") are evaluated now, through the setup step registry,
 *   and become static args, argTypes, parameters, decorators and tags.
 * - The remaining steps run in the story's `play` function.
 */
export async function compileFeature(src: string, id: string, options: CompileOptions = {}): Promise<string> {
  const isMarkdown = id.endsWith('.md');
  const { data: front, content } = isMarkdown ? matter(src) as { data: FrontMatter; content: string } : { data: {} as FrontMatter, content: src };

  // Parse without the front matter or any blank lines after it, then shift line numbers back so
  // they match the file. (The Markdown parser rejects tags on the Feature after a leading blank line,
  // so padding the content with blank lines to keep line numbers would break those files.)
  const lead = content.match(/^(?:[ \t]*\r?\n)*/)![0];
  const offset = src.slice(0, src.length - content.length + lead.length).split('\n').length - 1;
  const doc = parseGherkin(content.slice(lead.length), isMarkdown);
  const feature = doc.feature;
  if (!feature) throw new CompileError(id, undefined, 'No Feature found.');

  const dir = path.dirname(id);
  const componentPath = resolveComponent(id, front.component, options.componentDirs ?? []);
  const featureTags = sortTags(feature.tags);
  const featureBackground = await compileBackground(id, offset, children(feature).background);

  // Feature-level settings go on the default export (meta).
  const meta = mergeDrafts(newDraft(), featureBackground.draft, featureTags.draft);
  meta.decorators.push(...(front.decorators ?? []));
  const description = clean(feature.description);
  if (description) setDeep(meta.parameters, ['docs', 'description', 'component'], description);

  const stories: CompiledStory[] = [];
  const featureName = feature.name;

  const addScenarios = async (scenarios: Scenario[], rule?: { rule: Rule; draft: StoryDraft; steps: RuntimeStep[] }) => {
    for (const scenario of scenarios) {
      for (const instance of expandOutline(scenario)) {
        const scenarioTags = sortTags([...(rule?.rule.tags ?? []), ...scenario.tags, ...instance.tags]);
        const { draft, steps } = await compileSteps(id, offset, instance.steps);
        const storyDraft = mergeDrafts(newDraft(), rule?.draft ?? newDraft(), scenarioTags.draft, draft);
        const storyDescription = [clean(rule?.rule.description), clean(scenario.description)].filter(Boolean).join('\n\n');
        if (storyDescription) setDeep(storyDraft.parameters, ['docs', 'description', 'story'], storyDescription);
        stories.push({
          name: instance.name,
          draft: storyDraft,
          fnArgs: [...scenarioTags.fns],
          runtime: {
            feature: featureName,
            rule: rule?.rule.name,
            scenario: instance.name,
            tags: [...feature.tags, ...(rule?.rule.tags ?? []), ...scenario.tags, ...instance.tags].map((t) => t.name),
            steps: [...featureBackground.steps, ...(rule?.steps ?? []), ...steps],
          },
        });
      }
    }
  };

  const top = children(feature);
  await addScenarios(top.scenarios);
  for (const rule of top.rules) {
    const ruleChildren = children(rule);
    const background = await compileBackground(id, offset, ruleChildren.background);
    await addScenarios(ruleChildren.scenarios, { rule, ...background });
  }

  const usesDecorators = meta.decorators.length || stories.some((s) => s.draft.decorators.length);
  const decoratorsPath = usesDecorators ? resolveDecorators(id, options.decorators, componentPath) : undefined;
  const fnArgs = [...featureTags.fns];
  const usesFn = fnArgs.length || stories.some((s) => s.fnArgs.length);

  // Write the CSF module.
  const imports = [
    `import Component from ${JSON.stringify(componentPath)};`,
    decoratorsPath && `import * as decorators from ${JSON.stringify(decoratorsPath)};`,
    usesFn && `import { fn } from 'storybook/test';`,
    stories.some((s) => s.runtime.steps.length) && `import { runScenario } from ${JSON.stringify(options.runtimeModule ?? '@quickpickle/storybook')};`,
    options.stepsModule && `import ${JSON.stringify(options.stepsModule)};`,
  ].filter(Boolean);

  const exportNames = new Set<string>();
  const storyCode = stories.map((story) => {
    const exportName = uniqueIdentifier(story.name, exportNames);
    const props = [
      `name: ${JSON.stringify(story.name)}`,
      ...draftProps(story.draft, story.fnArgs),
      story.runtime.steps.length && `play: (ctx) => runScenario(ctx, ${JSON.stringify(story.runtime)})`,
    ].filter(Boolean);
    return `export const ${exportName} = {\n  ${props.join(',\n  ')},\n};`;
  });

  return `// Generated by @quickpickle/storybook from ${path.basename(id)}
${imports.join('\n')}

export default {
  ${[
    `title: ${JSON.stringify(front.title ?? featureName)}`,
    `component: Component`,
    ...draftProps(meta, fnArgs),
  ].join(',\n  ')},
};

${storyCode.join('\n\n')}
`;
}

interface CompiledStory {
  name: string;
  draft: StoryDraft;
  fnArgs: string[];
  runtime: { feature: string; rule?: string; scenario: string; tags: string[]; steps: RuntimeStep[] };
}

function children(parent: Feature | Rule) {
  const background = parent.children.find((c) => c.background)?.background;
  const scenarios = parent.children.filter((c) => c.scenario).map((c) => c.scenario!);
  const rules = parent.children.filter((c: any) => c.rule).map((c: any) => c.rule as Rule);
  return { background, scenarios, rules };
}

async function compileBackground(id: string, offset: number, background?: Background) {
  return background ? compileSteps(id, offset, background.steps) : { draft: newDraft(), steps: [] as RuntimeStep[] };
}

/**
 * Splits steps into leading Context steps, which are evaluated now into a draft,
 * and runtime steps, which are written into the play function.
 * @param offset Lines of front matter removed before parsing, added back to line numbers.
 */
async function compileSteps(id: string, offset: number, steps: readonly Step[]) {
  const draft = newDraft();
  const runtime: RuntimeStep[] = [];
  let setup = true;
  for (const [idx, step] of steps.entries()) {
    const type = getStepType(steps, idx);
    const line = step.location.line + offset;
    if (setup && type !== 'Context') setup = false;
    if (setup) {
      const match = findSetupStep(step.text);
      if (!match) {
        throw new CompileError(id, line, `Undefined setup step: "${step.text}"\n\nGiven steps before the first When/Then are evaluated when the feature is compiled.\nDefine it with defineSetupStep() from '@quickpickle/storybook', in a *.steps.js file.`);
      }
      const data = step.dataTable
        ? new DataTable(step.dataTable.rows.map((r) => r.cells.map((c) => c.value)))
        : step.docString ? new DocString(step.docString.content, step.docString.mediaType) : undefined;
      try {
        await match.f(draft, ...match.params, ...(data ? [data] : []));
      }
      catch (e: any) {
        throw new CompileError(id, line, `Setup step failed: "${step.text}"\n${e?.message ?? e}`);
      }
    }
    else {
      runtime.push({
        keyword: step.keyword,
        text: step.text,
        type,
        line,
        ...(step.dataTable && { data: step.dataTable.rows.map((r) => r.cells.map((c) => c.value)) }),
        ...(step.docString && { data: { content: step.docString.content, mediaType: step.docString.mediaType ?? null } }),
      });
    }
  }
  return { draft, steps: runtime };
}

/**
 * Sorts Gherkin tags into Storybook settings:
 * `@decorator:Name`, `@fn:argName`, layout tags, and plain Storybook tags.
 */
function sortTags(tags: readonly Tag[]) {
  const draft = newDraft();
  const fns: string[] = [];
  for (const { name } of tags) {
    const tag = name.replace(/^@/, '');
    const [kind, value] = tag.split(/:(.*)/s);
    if (kind === 'decorator' && value) draft.decorators.push(value);
    else if (kind === 'fn' && value) fns.push(value);
    else if (layouts.includes(tag)) draft.parameters.layout = tag;
    else draft.tags.push(tag);
  }
  return { draft, fns };
}

/** Expands a Scenario Outline into one instance per example row; a plain Scenario yields itself. */
function expandOutline(scenario: Scenario): { name: string; steps: Step[]; tags: readonly Tag[] }[] {
  const examples = scenario.examples.filter((e) => e.tableHeader && e.tableBody.length);
  if (!examples.length) return [{ name: scenario.name, steps: [...scenario.steps], tags: [] }];

  return examples.flatMap((ex: Examples) => ex.tableBody.map((row) => {
    const params = Object.fromEntries(ex.tableHeader!.cells.map((c, i) => [c.value, row.cells[i]?.value ?? '']));
    const sub = (t: string) => t.replace(/<([^<>]+)>/g, (m, p) => (p in params ? params[p] : m));
    const name = sub(scenario.name) !== scenario.name
      ? sub(scenario.name)
      : `${scenario.name} (${Object.values(params).join(', ')})`;
    const steps = scenario.steps.map((s) => ({
      ...s,
      text: sub(s.text),
      ...(s.dataTable && { dataTable: { ...s.dataTable, rows: s.dataTable.rows.map((r) => ({ ...r, cells: r.cells.map((c) => ({ ...c, value: sub(c.value) })) })) } }),
      ...(s.docString && { docString: { ...s.docString, content: sub(s.docString.content) } }),
    }));
    return { name, steps, tags: ex.tags };
  }));
}

function mergeDrafts(target: StoryDraft, ...drafts: StoryDraft[]): StoryDraft {
  for (const d of drafts) {
    Object.assign(target.args, d.args);
    for (const [k, v] of Object.entries(d.argTypes)) target.argTypes[k] = { ...target.argTypes[k], ...v };
    deepAssign(target.parameters, d.parameters);
    // Later (more specific) decorators come first, so they wrap the story most closely.
    target.decorators.unshift(...d.decorators.filter((x) => !target.decorators.includes(x)));
    target.tags.push(...d.tags.filter((x) => !target.tags.includes(x)));
  }
  return target;
}

function draftProps(draft: StoryDraft, fnArgs: string[]): string[] {
  const args = Object.entries(draft.args).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  args.push(...fnArgs.map((k) => `${JSON.stringify(k)}: fn()`));
  return [
    draft.tags.length && `tags: ${JSON.stringify(draft.tags)}`,
    args.length && `args: { ${args.join(', ')} }`,
    Object.keys(draft.argTypes).length && `argTypes: ${JSON.stringify(draft.argTypes)}`,
    Object.keys(draft.parameters).length && `parameters: ${JSON.stringify(draft.parameters)}`,
    draft.decorators.length && `decorators: [${draft.decorators.map((d) => `decorators[${JSON.stringify(d)}]`).join(', ')}]`,
  ].filter((p): p is string => !!p);
}

function resolveComponent(id: string, component: string | undefined, componentDirs: string[]): string {
  const dir = path.dirname(id);
  if (component && /^\.{0,2}\//.test(component)) {
    const file = path.resolve(dir, component);
    if (fs.existsSync(file)) return file;
    throw new CompileError(id, undefined, `Component "${component}" from the front matter was not found at ${file}.`);
  }
  const name = component ?? path.basename(id).replace(featureRegex, '');
  const tried: string[] = [];
  for (const d of [dir, ...componentDirs]) {
    for (const ext of componentExtensions) {
      const file = path.resolve(d, name + ext);
      tried.push(file);
      if (fs.existsSync(file)) return file;
    }
  }
  throw new CompileError(id, undefined, `Could not find the component "${name}". Tried:\n${tried.map((t) => `  - ${t}`).join('\n')}\n\nSet the componentDir option for @quickpickle/storybook, or add front matter to a .feature.md file:\n---\ncomponent: ./path/to/${name}.svelte\n---`);
}

function resolveDecorators(id: string, decorators: string | undefined, componentPath: string): string {
  if (decorators) return decorators;
  const tried: string[] = [];
  for (const d of [path.dirname(id), path.dirname(componentPath)]) {
    for (const base of ['decorators/index', 'decorators']) {
      for (const ext of moduleExtensions) {
        const file = path.resolve(d, base + ext);
        tried.push(file);
        if (fs.existsSync(file)) return file;
      }
    }
  }
  throw new CompileError(id, undefined, `This feature uses @decorator: tags, but no decorators module was found. Tried:\n${tried.map((t) => `  - ${t}`).join('\n')}\n\nSet the decorators option for @quickpickle/storybook.`);
}

function uniqueIdentifier(name: string, used: Set<string>): string {
  let base = name.replace(/[^\p{L}\p{N}]+(.)?/gu, (_, c) => (c ? c.toUpperCase() : '')).replace(/^\p{Ll}/u, (c) => c.toUpperCase());
  if (!base || /^\p{N}/u.test(base)) base = `Story${base}`;
  let id = base;
  for (let i = 2; used.has(id); i++) id = `${base}${i}`;
  used.add(id);
  return id;
}

function clean(text?: string) {
  return (text ?? '').split('\n').map((l) => l.trim()).join('\n').trim();
}

function setDeep(obj: Record<string, any>, keys: string[], value: any) {
  const last = keys.pop()!;
  for (const k of keys) obj = obj[k] ??= {};
  obj[last] = value;
}

function deepAssign(target: Record<string, any>, src: Record<string, any>) {
  for (const [k, v] of Object.entries(src)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && target[k] && typeof target[k] === 'object') deepAssign(target[k], v);
    else target[k] = v;
  }
  return target;
}
