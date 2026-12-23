import { addStepDefinition, findStepDefinitionMatch, type StepStyle } from './steps.js';
import { get, defaultsDeep } from 'lodash-es';
import type { Plugin, ResolvedConfig as ViteResolvedConfig } from 'vite'
import {
  BeforeAll,
  Before,
  AfterAll,
  After,
  BeforeStep,
  AfterStep,
  BeforeCall,
  AfterCall,
  applyHooks,
  type StepCall,
} from './hooks.js';
import { explodeTags, renderGherkin, parseGherkin, getStepType } from './render.js';
import { DataTable } from './models/DataTable.js';
import { DocString } from './models/DocString.js';
import { normalizeTags, tagsMatch } from './tags.js';
import { parseSpecConfig, type SpecConfig } from 'gherkinspec/config';

export {
  setWorldConstructor,
  getWorldConstructor,
  QuickPickleWorld,
  QuickPickleWorldInterface,
  ScreenshotComparisonOptions,
  VisualConfigSetting,
  VisualWorld,
  VisualWorldInterface,
  VisualDiffResult,
  defaultScreenshotComparisonOptions,
  InfoConstructor,
  AriaRoleExtended,
  isAriaRoleExtended,
} from './world.js';
export { DocString, DataTable }
export { explodeTags, tagsMatch, normalizeTags, applyHooks, parseGherkin, getStepType }
export { defineParameterType, extendParameterType, withStepStyle, nextRegistrationPass, type StepStyle } from './steps.js'

const featureRegex = /\.feature(?:\.md)?$/;

export { BeforeAll, Before, AfterAll, After, BeforeStep, AfterStep, BeforeCall, AfterCall, type StepCall };

export const Given = addStepDefinition;
export const When = addStepDefinition;
export const Then = addStepDefinition;

interface Step {
  text: string;
  dataTable?: any;
  docString?: {
    text: string;
  };
  type: {
    type: 'given' | 'when' | 'then';
    name: string;
  };
}

interface StepDefinitionMatch {
  stepDefinition: {
    expression: string|RegExp;
    f: (...args: any[]) => any;
    style?: StepStyle;
  };
  parameters: any[];
}

const stackRegex = /\.feature(?:\.md)?:\d+:\d+/
export function formatStack(text:string, line:string) {
  if (!text.match(stackRegex)) return text
  let stack = text.split('\n')
  while(!stack[0].match(stackRegex)) stack.shift()
  // Frames look like "at /x.feature:54:19" or, inside a named function such as
  // initScenario (e.g. Background steps), "at initScenario (/x.feature:37:3)"
  stack[0] = stack[0].replace(/:\d+:\d+(\)?)$/, `:${line}:1$1`)
  return stack.join('\n')
}

function raceTimeout<T>(work: Promise<T>, ms: number, errorMessage?: string) {
  let timerId: ReturnType<typeof setTimeout>;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timerId = setTimeout(() => reject(new Error(errorMessage)), ms);
  });

  // make sure to clearTimeout on either success *or* failure
  const wrapped = work.finally(() => clearTimeout(timerId));
  return Promise.race([wrapped, timeoutPromise]);
}

export const gherkinStep = async (stepType:"Context"|"Action"|"Outcome", step: string, state: any, line: number, stepIdx:number, explodeIdx?:number, data?:any):Promise<any> => {

  try {
    // Set the state info
    state.info.stepType = stepType
    state.info.step = step
    state.info.line = line
    state.info.stepIdx = stepIdx
    state.info.explodedIdx = explodeIdx

    // Sort out the DataTable or DocString
    let dataType = ''
    if (Array.isArray(data)) {
      data = new DataTable(data)
      dataType = 'dataTable'
    }
    else if (data?.hasOwnProperty('content')) {
      data = new DocString(data.content, data.mediaType)
      dataType = 'docString'
    }

    const promise = async () => {

      await applyHooks('beforeStep', state);

      try {
        const stepDefinitionMatch: StepDefinitionMatch = findStepDefinitionMatch(step, { stepType, dataType });
        const { expression, f, style } = stepDefinitionMatch.stepDefinition
        const call:StepCall = { expression, args: [...stepDefinitionMatch.parameters] }
        try {
          await applyHooks('beforeCall', state, call);
          // the data table or doc string is passed only when the step has one, as in Cucumber
          const args = dataType ? [...call.args, data] : call.args
          if ((style ?? state.config?.stepStyle) === 'cucumber') await f.call(state, ...args);
          else await f.call(state, state, ...args);
        }
        finally {
          await applyHooks('afterCall', state, call);
        }
      }
      catch(e:any) {
        // Add the Cucumber info to the error message
        e.message = `${step} (#${line})\n${e.message}`

        // Sort out the stack for the Feature file
        e.stack = formatStack(e.stack, state.info.line)

        // Set the flag that this error has been added to the state
        e.isStepError = true

        // Add the error to the state
        state.info.errors.push(e)

        // If not in a soft fail mode, re-throw the error
        if (state.isComplete || !state.tagsMatch(state.config.softFailTags)) throw e
      }
      finally {
        await applyHooks('afterStep', state);
      }

    }
    await raceTimeout(promise(), state.config.stepTimeout, `Step timed out after ${state.config.stepTimeout}ms`)
  }
  catch(e:any) {

    // If the error hasn't already been added to the state:
    if (!e.isStepError) {

      // Add the Cucumber info to the error message
      e.message = `${step} (#${line})\n${e.message}`

      // Add the error to the state
      state.info.errors.push(e)
    }

    // If in soft fail mode and the state is not complete, don't throw the error
    if (state.tagsMatch(state.config.softFailTags) && (!state.isComplete || !state.info.errors.length)) return

    // The After hook is usually run in the rendered file, at the end of the rendered steps.
    // But, if the tests have failed, then it should run here, since the test is halted.
    await raceTimeout(applyHooks('after', state), state.config.stepTimeout, `After hook timed out after ${state.config.stepTimeout}ms`)

    // Otherwise throw the error
    throw e
  }
  finally {
    if (state.info.errors.length && state.isComplete) {
      let error = state.info.errors[state.info.errors.length-1]
      error.message = `Scenario finished with ${state.info.errors.length} errors:\n\n${state.info.errors.map((e:any) => e?.message || '(no error message)').reverse().join('\n\n')}`
      throw error
    }
  }

};

export type QuickPickleConfigSetting<T = {[key:string]:any}> = Partial<{
  root?:string
  stepTimeout: number
  todoTags: string|string[]
  skipTags: string|string[]
  failTags: string|string[]
  softFailTags: string|string[]
  concurrentTags: string|string[]
  sequentialTags: string|string[]
  explodeTags: string|string[]|string[][]
  stepStyle: StepStyle
  /** The path of a GherkinSpec's file, _gherkinspec.yml, from the root. See gherkinspec. */
  gherkinspec: string
  worldConfig: Partial<T>
}>;

export type QuickPickleConfig<T = {[key:string]:any}> = {
  root: string
  stepTimeout: number
  todoTags: string[]
  skipTags: string[]
  failTags: string[]
  softFailTags: string[]
  concurrentTags: string[]
  sequentialTags: string[]
  explodeTags: string[][]
  stepStyle: StepStyle
  gherkinspec?: string
  worldConfig: Partial<T>
};

export const defaultConfig: QuickPickleConfig = {

  /**
   * The root directory for the tests to run, from vite or vitest config
   */
  root: '',

  /**
   * The maximum time in ms to wait for a step to complete.
   */
  stepTimeout: 5000,

  /**
   * How step functions are called: 'world' passes the world as the first argument,
   * `(world, ...params)`; 'cucumber' calls them Cucumber-style, with the world as `this`
   * and only the parameters as arguments. The world is always available as `this`.
   */
  stepStyle: 'world',

  /**
   * Tags to mark as todo, using Vitest's `test.todo` implementation.
   */
  todoTags: ['@todo','@wip'],

  /**
   * Tags to skip, using Vitest's `test.skip` implementation.
   */
  skipTags: ['@skip'],

  /**
   * Tags to mark as failing, using Vitest's `test.failing` implementation.
   */
  failTags: ['@fails', '@failing', '@should-fail'],

  /**
   * Tags to mark as soft failing, allowing further steps to run until the end of the scenario.
   */
  softFailTags: ['@soft', '@softfail'],

  /**
   * Tags to run in parallel, using Vitest's `test.concurrent` implementation.
   */
  concurrentTags: ['@concurrent'],

  /**
   * Tags to run sequentially, using Vitest's `test.sequential` implementation.
   */
  sequentialTags: ['@sequential'],

  /**
   * Explode tags into multiple tests, e.g. for different browsers.
   */
  explodeTags: [],

  /**
   * The config for the World class. Must be serializable with JSON.stringify.
   * Not used by the default World class, but may be used by plugins or custom
   * implementations, like @quickpickle/playwright.
   */
  worldConfig: {},

}

interface ResolvedConfig extends ViteResolvedConfig {
  quickpickle?: Partial<QuickPickleConfig>;
}

function is2d(arr:string|string[]|string[][]):arr is string[][] {
  return Array.isArray(arr) && arr.every(item => Array.isArray(item))
}

/**
 * QuickPickle's config as the plugin uses it: from the vite or vitest config (`test.quickpickle`,
 * then `quickpickle`), then the options passed to the plugin, then the defaults, all filled in,
 * with the layers of its GherkinSpec, if it has one, added to its explodeTags.
 */
export function resolveQuickPickleConfig(viteConfig:any, passedConfig:QuickPickleConfigSetting = {}, spec?:SpecConfig):QuickPickleConfig {
  const sources = [get(viteConfig, 'test.quickpickle') || {}, get(viteConfig, 'quickpickle') || {}, passedConfig]
  const config:QuickPickleConfig = defaultsDeep({}, ...sources, defaultConfig)
  config.todoTags = normalizeTags(config.todoTags)
  config.skipTags = normalizeTags(config.skipTags)
  config.failTags = normalizeTags(config.failTags)
  config.softFailTags = normalizeTags(config.softFailTags)
  config.concurrentTags = normalizeTags(config.concurrentTags)
  config.sequentialTags = normalizeTags(config.sequentialTags)
  if (is2d(config.explodeTags)) config.explodeTags = config.explodeTags.map(normalizeTags)
  else config.explodeTags = [normalizeTags(config.explodeTags)]
  // A spec's layers are a group of their own, so a scenario runs once in each layer it's tagged with.
  // A layer can also be in another group (see explodeTags).
  if (spec?.layers.length) config.explodeTags = [...config.explodeTags, spec.layers.map(l => l.name)]
  if (!config.root) config.root = viteConfig?.root ?? ''
  return config
}

export const quickpickle = (conf:Partial<QuickPickleConfigSetting> = {}):Plugin => {
  let config:QuickPickleConfig
  let passedConfig:QuickPickleConfigSetting = {...conf}

  return {
    name: 'quickpickle-transform',
    // Vitest's default of 5000ms for a whole test is no longer than one step's limit, so a slow step
    // would end with Vitest's general error instead of its own. A project's own setting still wins.
    config(userConfig:any):any {
      if (userConfig?.test?.testTimeout === undefined) return { test: { testTimeout: 30000 } }
    },
    async configResolved(resolvedConfig: ResolvedConfig) {
      config = resolveQuickPickleConfig(resolvedConfig, passedConfig)
      // The GherkinSpec's layers. (Node is imported here, so browsers never load it.)
      if (config.gherkinspec) {
        const { readFile } = await import('node:fs/promises')
        const { resolve } = await import('node:path')
        const file = resolve(config.root, config.gherkinspec)
        const text = await readFile(file, 'utf8').catch(() => { throw new Error(`QuickPickle gherkinspec: ${file} not found`) })
        config = resolveQuickPickleConfig(resolvedConfig, passedConfig, parseSpecConfig(text, config.gherkinspec))
      }
    },
    async transform(src: string, id: string) {
      if (featureRegex.test(id)) {
        return renderGherkin(src, config, id.match(/\.md$/) ? true : false)
      }
    },
  };
}

export default quickpickle;
