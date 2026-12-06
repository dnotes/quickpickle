import { ExpressionFactory, ParameterTypeRegistry, type Expression } from '@cucumber/cucumber-expressions';

/**
 * The static parts of a story that build-time ("setup") steps can change.
 * Everything in here is written into the generated CSF as literals,
 * so values must be JSON-serializable.
 */
export interface StoryDraft {
  args: Record<string, any>;
  argTypes: Record<string, any>;
  parameters: Record<string, any>;
  /** Names of decorators, imported from the decorators module. */
  decorators: string[];
  /** Storybook tags, without the leading "@". */
  tags: string[];
}

export type SetupStepFunction = (draft: StoryDraft, ...params: any[]) => void | Promise<void>;

interface SetupStepDefinition {
  expression: string | RegExp;
  cucumberExpression: Expression;
  f: SetupStepFunction;
}

interface SetupRegistry {
  steps: SetupStepDefinition[];
  expressionFactory: ExpressionFactory;
}

// The registry lives on globalThis so that step files and the Storybook preset share it,
// even if they end up loading different copies of this module.
const registryKey = Symbol.for('@quickpickle/storybook:setupSteps');

function registry(): SetupRegistry {
  const g = globalThis as any;
  if (!g[registryKey]) {
    g[registryKey] = {
      steps: [],
      expressionFactory: new ExpressionFactory(new ParameterTypeRegistry()),
    } satisfies SetupRegistry;
  }
  return g[registryKey];
}

/**
 * Defines a build-time step. Context steps ("Given") at the start of a Background or Scenario
 * are matched against these definitions when the feature file is compiled, and their effects
 * on the draft become the story's static args, argTypes, parameters, decorators and tags.
 *
 * @example
 * defineSetupStep('the component is {string}', (draft, prop) => {
 *   draft.args[prop] = true;
 * });
 */
export function defineSetupStep(expression: string | RegExp, f: SetupStepFunction): void {
  const r = registry();
  r.steps.push({ expression, f, cucumberExpression: r.expressionFactory.createExpression(expression) });
}

/** Removes all setup step definitions, so that step files can be reloaded. */
export function clearSetupSteps(): void {
  registry().steps.length = 0;
}

export interface SetupStepMatch {
  f: SetupStepFunction;
  params: any[];
}

/**
 * Finds the setup step definition matching a step's text.
 * @throws if more than one definition matches
 */
export function findSetupStep(text: string): SetupStepMatch | undefined {
  const matches = registry().steps
    .map((step) => ({ step, args: step.cucumberExpression.match(text) }))
    .filter((m) => m.args);
  if (matches.length > 1) {
    throw new Error(`Multiple setup step definitions match "${text}":\n${matches.map((m) => `  - ${m.step.expression}`).join('\n')}`);
  }
  if (!matches.length) return undefined;
  return { f: matches[0].step.f, params: matches[0].args!.map((a) => a.getValue(null)) };
}

export function newDraft(): StoryDraft {
  return { args: {}, argTypes: {}, parameters: {}, decorators: [], tags: [] };
}
