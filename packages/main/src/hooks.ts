import { isFunction, isString, isObject, concat, sortBy } from 'lodash-es'
import { tagsFunction } from './tags.js';
import { currentRegistrationPass } from './steps.js';

type HookFunction = (state: any, ...args: any[]) => Promise<void>

/** The call to a step definition. A BeforeCall hook may change `args`. */
export type StepCall = {
  expression: string|RegExp
  /** The values for the step's parameters, without the world or any data table or doc string. */
  args: any[]
  [key:string]: any
}
type CallHookFunction = (state:any, call:StepCall) => any
type AddCallHookFunction = (hook: CallHookFunction | { name?:string, weight?:number, tags?:string, f:CallHookFunction }) => void

interface Hook {
  name: string
  f: HookFunction
  tags: string
  tagsFunction: (tags:string[]) => boolean
  weight: number
  pass?: number
}

interface HookCollection {
  [key: string]: Hook[];
}

const allHooks: HookCollection = {
  beforeAll: [],
  before: [],
  beforeStep: [],
  beforeCall: [],
  afterCall: [],
  afterAll: [],
  after: [],
  afterStep: [],
};

const hookNames: { [key: string]: string } = {
  beforeAll: 'BeforeAll',
  before: 'Before',
  beforeStep: 'BeforeStep',
  beforeCall: 'BeforeCall',
  afterCall: 'AfterCall',
  afterAll: 'AfterAll',
  after: 'After',
  afterStep: 'AfterStep',
};

export const applyHooks = async (hooksName: string, state: any, ...args:any[]): Promise<void> => {
  const hooks = sortBy(allHooks[hooksName], 'weight');
  for (let i = 0; i < hooks.length; i++) {
    let hook = hooks[i]
    const result = hook.tagsFunction(state.info.tags.map((t:string) => t.toLowerCase()));
    if (result) {
      await hook.f.call(state, state, ...args) // the world is both `this` and the argument
    }
  }
  return state;
};

const addHook = (hooksName: string, p1: string | Partial<Hook> & { f: HookFunction } | HookFunction, p2?: string | string[] | HookFunction): void => {

  let hook:Hook = { name:'', f:async ()=>{}, tags:'', tagsFunction: () => true, weight: 0 }

  if (isFunction(p1)) hook = { ...hook, f: p1}
  else if (isString(p1)) hook.tags = p1
  else hook = { ...hook, ...p1 }

  if (isFunction(p2)) hook.f = p2

  if (!hook.f) throw new Error('Function required: ' + JSON.stringify({ p1, p2 }))

  hook.tagsFunction = tagsFunction(hook.tags.toLowerCase())

  // Skip re-registrations from setup files re-run for a later feature file (Vitest `isolate: false`).
  // Identical hooks in the same pass (e.g. made by a factory function) are all kept.
  const pass = currentRegistrationPass()
  const source = hook.f.toString()
  if (allHooks[hooksName].some(h => h.pass !== pass && h.name === hook.name && h.tags === hook.tags && h.weight === hook.weight && h.f.toString() === source)) return
  hook.pass = pass

  allHooks[hooksName] = concat(allHooks[hooksName], hook);
};

type AddHookFunction = (p1: string | Partial<Hook> & { f: HookFunction } | HookFunction, p2?: HookFunction) => void

export const BeforeAll:AddHookFunction = (p1,p2): void => { addHook('beforeAll', p1, p2) };

export const Before:AddHookFunction = (p1,p2): void => { addHook('before', p1, p2) };

export const BeforeStep:AddHookFunction = (p1,p2): void => { addHook('beforeStep', p1, p2) };

export const AfterAll:AddHookFunction = (p1,p2): void => { addHook('afterAll', p1, p2) };

export const After:AddHookFunction = (p1,p2): void => { addHook('after', p1, p2) };

export const AfterStep:AddHookFunction = (p1,p2): void => { addHook('afterStep', p1, p2) };

// For step libraries: these run around the call to the step definition itself, inside BeforeStep and AfterStep.
// Hooks with a lower weight run first. AfterCall runs even if the call (or a BeforeCall hook) fails.
export const BeforeCall:AddCallHookFunction = (hook): void => { addHook('beforeCall', hook as any) };

export const AfterCall:AddCallHookFunction = (hook): void => { addHook('afterCall', hook as any) };
