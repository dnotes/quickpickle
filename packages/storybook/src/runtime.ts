import { QuickPickleWorld, gherkinStep, applyHooks, defaultConfig, normalizeTags, type QuickPickleConfig } from 'quickpickle';

/**
 * A runtime step, as written into the generated CSF by the compiler.
 */
export interface RuntimeStep {
  /** The step keyword as written, e.g. "When " or "And ". */
  keyword: string;
  text: string;
  type: 'Context' | 'Action' | 'Outcome';
  line: number;
  /** A DataTable as rows of cells, or a DocString as { content, mediaType }. */
  data?: string[][] | { content: string; mediaType: string | null };
}

export interface RuntimeScenario {
  feature: string;
  rule?: string;
  scenario: string;
  tags: string[];
  steps: RuntimeStep[];
}

/**
 * The parts of Storybook's play-function context that the World uses.
 */
export interface PlayContext {
  args: Record<string, any>;
  canvas: any;
  canvasElement: HTMLElement;
  userEvent: any;
  step: (label: string, play: () => Promise<void> | void) => Promise<void>;
  [key: string]: any;
}

const config: QuickPickleConfig = {
  ...defaultConfig,
  todoTags: normalizeTags(defaultConfig.todoTags),
  skipTags: normalizeTags(defaultConfig.skipTags),
  failTags: normalizeTags(defaultConfig.failTags),
  softFailTags: normalizeTags(defaultConfig.softFailTags),
  concurrentTags: normalizeTags(defaultConfig.concurrentTags),
  sequentialTags: normalizeTags(defaultConfig.sequentialTags),
};

/**
 * The World for steps run in a Storybook play function. Step definitions receive it as
 * their first argument, and can use Storybook's `canvas` queries, `userEvent` and `args`.
 */
export class StorybookWorld extends QuickPickleWorld {
  /** The full Storybook play-function context. */
  storyContext: PlayContext;

  constructor(storyContext: PlayContext, info: ConstructorParameters<typeof QuickPickleWorld>[1]) {
    super(storyContext as any, info);
    this.storyContext = storyContext;
  }

  get args() { return this.storyContext.args; }
  get canvas() { return this.storyContext.canvas; }
  get canvasElement() { return this.storyContext.canvasElement; }
  get userEvent() { return this.storyContext.userEvent; }
}

/**
 * Runs a scenario's runtime steps inside a Storybook play function.
 * Each step is shown as a labelled step in the Interactions panel.
 */
export async function runScenario(ctx: PlayContext, scenario: RuntimeScenario): Promise<void> {
  const common = { info: { feature: scenario.feature, tags: scenario.tags } };
  const state = new StorybookWorld(ctx, {
    feature: scenario.feature,
    rule: scenario.rule,
    scenario: scenario.scenario,
    tags: scenario.tags,
    steps: scenario.steps.map((s) => s.text),
    common,
    config,
  } as any);
  await state.init();
  await applyHooks('before', state);

  for (const [idx, step] of scenario.steps.entries()) {
    await ctx.step(`${step.keyword}${step.text}`, async () => {
      await gherkinStep(step.type, step.text, state, step.line, idx + 1, undefined, step.data);
    });
  }

  await applyHooks('after', state);
}
