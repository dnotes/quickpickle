import { ExpressionFactory, ParameterTypeRegistry, Expression, ParameterType, CucumberExpressionGenerator, GeneratedExpression } from '@cucumber/cucumber-expressions';
import { type IParameterTypeDefinition } from './shims/cucumber.js';

export type StepStyle = 'world'|'cucumber'

interface StepDefinition {
  expression: string|RegExp;
  f: (state: any, ...args: any[]) => any;
  priority: number;
  /** When set, the definition is always called in this style, whatever the `stepStyle` config. */
  style?: StepStyle;
  /** The registration pass in which the definition was registered. */
  pass?: number;
  /** The compiled expression; rebuilt whenever the parameter types change. */
  cucumberExpression?: Expression;
  compiledFor?: number;
}

interface Step {
  text: string;
  type: {
    type: 'given' | 'when' | 'then';
    name: string;
  };
}

interface StepDefinitionMatch {
  stepDefinition: StepDefinition;
  parameters: any[];
}

const steps: StepDefinition[] = [];

// Each generated feature file starts a new "registration pass" after the setup files have run.
// With Vitest's `isolate: false`, setup files run again for every feature file in the same
// module context, so a definition identical to one from an EARLIER pass is a re-run, not a new one.
let registrationPass = 0
/** @internal Called by each generated feature file. */
export function nextRegistrationPass() { registrationPass++ }
export function currentRegistrationPass() { return registrationPass }

const typeName: Record<string, string> = {
  given: 'Given',
  then: 'Then',
  when: 'When',
};

// Parameter types are kept in QuickPickle's own map, so they can be overridden by priority.
// The Cucumber registry (which can't remove or replace types) is rebuilt from it when needed.
const parameterTypes = new Map<string, { definition: IParameterTypeDefinition<any>, priority: number }>()
let parameterTypeRegistry = new ParameterTypeRegistry();
let expressionFactory = new ExpressionFactory(parameterTypeRegistry);
let registryVersion = 0
let registryIsStale = false

const cucumberExpressionGenerator = new CucumberExpressionGenerator(() => getRegistry().parameterTypes)

const buildParameterType = (type:IParameterTypeDefinition<any>): ParameterType<unknown> => {
  return new ParameterType(
    type.name,
    type.regexp,
    null,
    type.transformer,
    type.useForSnippets ?? true,
    type.preferForRegexpMatch ?? false,
  )
}

// Extensions apply to whichever definition of a name wins, whenever it's registered.
type ParameterTypeExtension = (definition:IParameterTypeDefinition<any>) => IParameterTypeDefinition<any>
const parameterTypeExtensions = new Map<string, ParameterTypeExtension>()

const buildExtendedParameterType = (type:IParameterTypeDefinition<any>) => {
  return buildParameterType(parameterTypeExtensions.get(type.name)?.(type) ?? type)
}

function getRegistry():ParameterTypeRegistry {
  if (registryIsStale) {
    parameterTypeRegistry = new ParameterTypeRegistry()
    for (const { definition } of parameterTypes.values()) parameterTypeRegistry.defineParameterType(buildExtendedParameterType(definition))
    expressionFactory = new ExpressionFactory(parameterTypeRegistry)
    registryVersion++
    registryIsStale = false
  }
  return parameterTypeRegistry
}

const regexpKey = (r: string|RegExp|readonly (string|RegExp)[]): string => {
  return ([] as (string|RegExp)[]).concat(r as any).map(r => r instanceof RegExp ? `/${r.source}/${r.flags}` : r).join('|')
}

/**
 * Defines a custom parameter type for Cucumber Expressions.
 * A definition with a higher priority replaces an existing type with the same name,
 * and one with a lower priority is ignored, like step definitions.
 * @param parameterType the parameter type definition
 * @param priority the priority of the definition (default 0; built-in types use negative priorities)
 */
export const defineParameterType = (parameterType: IParameterTypeDefinition<any>, priority:number = 0): void => {
  const built = buildParameterType(parameterType) // validates the definition right away
  const existing = parameterTypes.get(parameterType.name)
  if (existing) {
    if (priority < existing.priority) return
    if (priority === existing.priority) {
      // Setup files can be re-run in the same module context (e.g. Vitest `isolate: false`),
      // so re-defining an identical parameter type is a no-op instead of an error.
      if (buildParameterType(existing.definition).regexpStrings.join('|') === built.regexpStrings.join('|')) return
      throw new Error(`There is already a parameter type with name ${parameterType.name}`)
    }
    parameterTypes.set(parameterType.name, { definition: parameterType, priority })
    registryIsStale = true
    return
  }
  parameterTypes.set(parameterType.name, { definition: parameterType, priority })
  if (registryIsStale) return
  try {
    parameterTypeRegistry.defineParameterType(buildExtendedParameterType(parameterType))
    registryVersion++ // so expressions that failed on this undefined type are compiled again
  }
  catch(e) {
    parameterTypes.delete(parameterType.name)
    throw e
  }
};

/**
 * Lets a library adjust a parameter type that projects define for themselves, e.g. to accept more than
 * the project's regexp says, or to normalize the value. It applies to whichever definition of the name
 * has priority, whether that's defined before or after this call. A later extension of the same name
 * replaces this one.
 * @param name the name of the parameter type
 * @param extension receives the definition and returns the one to use
 */
export const extendParameterType = (name:string, extension:ParameterTypeExtension): void => {
  parameterTypeExtensions.set(name, extension)
  if (parameterTypes.has(name)) registryIsStale = true
}

// Built-in parameter types, at a negative priority so that user definitions override them
defineParameterType({
  name: 'should',
  regexp: /should not|should NOT|SHOULD NOT|should|SHOULD/,
  transformer: (s:string) => !/not/i.test(s),
  useForSnippets: false,
}, -10)

function compile(stepDefinition:StepDefinition):Expression {
  getRegistry()
  if (!stepDefinition.cucumberExpression || stepDefinition.compiledFor !== registryVersion) {
    stepDefinition.cucumberExpression = expressionFactory.createExpression(stepDefinition.expression)
    stepDefinition.compiledFor = registryVersion
  }
  return stepDefinition.cucumberExpression
}

export const addStepDefinition = (expression: string|RegExp, f: (state: any, ...args: any[]) => any, priority: number = 0, style?: StepStyle): void => {
  // Skip re-registrations from setup files re-run for a later feature file (Vitest `isolate: false`).
  // Identical definitions in the SAME pass are kept, so real duplicates are still reported as ambiguous.
  const key = regexpKey(expression)
  const source = f.toString()
  if (steps.some(s => s.pass !== registrationPass && regexpKey(s.expression) === key && s.priority === priority && s.f.toString() === source)) return
  const stepDefinition:StepDefinition = { expression, f, priority, style, pass: registrationPass }
  // Compile right away to report syntax errors early; a parameter type that is
  // defined later is fine, because the expression is compiled again when matching.
  try { compile(stepDefinition) }
  catch(e:any) { if (e?.constructor?.name !== 'UndefinedParameterTypeError') throw e }
  steps.push(stepDefinition);
};

/**
 * Returns Given, When and Then functions whose step definitions are always called in the given style,
 * whatever the project's `stepStyle` config. Step libraries use this to keep working in every project:
 * @example const { Given, When, Then } = withStepStyle('world')
 */
export function withStepStyle(style:StepStyle) {
  const define = (expression: string|RegExp, f: (...args: any[]) => any, priority: number = 0) => addStepDefinition(expression, f, priority, style)
  return { Given: define, When: define, Then: define }
}

const isUndefinedParameterTypeError = (e:any) => e?.constructor?.name === 'UndefinedParameterTypeError'

/** Step definitions that can't be compiled because they use a parameter type that doesn't exist. */
const uncompilableDefinitions = (): { expression: string|RegExp, parameterType: string }[] => {
  return steps.flatMap(stepDefinition => {
    try { compile(stepDefinition); return [] }
    catch(e:any) { return isUndefinedParameterTypeError(e) ? [{ expression: stepDefinition.expression, parameterType: e.undefinedParameterTypeName }] : [] }
  })
}

const findStepDefinitionMatches = (step:string): StepDefinitionMatch[] => {
  return steps.reduce((accumulator: StepDefinitionMatch[], stepDefinition: StepDefinition) => {
    // Get the highest priority from the accumulator
    const priority = accumulator?.[0]?.stepDefinition.priority ?? -9999;
    // If the StepDefinition has a lower priority, don't even check it
    if (stepDefinition.priority < priority) return accumulator;
    // Check the StepDefinition for matches
    // A definition using an undefined parameter type can't match anything, but must not
    // break the lookup for every other step; it is reported if a step turns out undefined.
    let expression:Expression
    try { expression = compile(stepDefinition) }
    catch(e:any) { if (isUndefinedParameterTypeError(e)) return accumulator; throw e }
    const matches = expression.match(step);
    // If there are no matches, skip it
    if (!matches) return accumulator;
    // If the StepDefinition matches the step, create a StepDefinitionMatch
    const stepDefinitionMatch: StepDefinitionMatch = {
      stepDefinition,
      parameters: matches.map((match: any) => match.getValue())
    }
    // Add to or replace the accumulator, depending on the priority
    return stepDefinition.priority === priority
      ? [...accumulator, stepDefinitionMatch]
      : [stepDefinitionMatch];
  }, []);
};

type SnippetData = {
  stepType:'Context'|'Action'|'Outcome'
  dataType:string
}
export const findStepDefinitionMatch = (step:string, snippetData:SnippetData): StepDefinitionMatch => {
  const stepDefinitionMatches = findStepDefinitionMatches(step);

  // If it's not found
  if (!stepDefinitionMatches || stepDefinitionMatches.length === 0) {
    let snippet = getSnippet(step, snippetData);
    const uncompilable = uncompilableDefinitions()
    const note = uncompilable.length
      ? `\nThese step definitions could not be used, because they use parameter types that are not defined:\n${uncompilable.map(u => ` - "${u.expression}" uses {${u.parameterType}}`).join('\n')}\n`
      : ''
    throw new Error(`Undefined. Implement with the following snippet:
${snippet}
${note}`);
  }

  if (stepDefinitionMatches.length > 1) {
    const priority = stepDefinitionMatches[0].stepDefinition?.priority ?? 0;
    const patterns = stepDefinitionMatches.map(m => m.stepDefinition.expression).join('\n - ');
    throw new Error(
      `Ambiguous step: '${step}'\n` +
      `Multiple patterns match with equal priority (${priority}):\n - ${patterns}\n\n` +
      `Resolve by adding a higher priority to one of them:\n` +
      `  Given('${step}', yourFunction, ${priority + 1});`
    );
  }

  return stepDefinitionMatches[0];
};

function getSnippet(step:string, { stepType, dataType }:SnippetData):string {

  const generatedExpressions = cucumberExpressionGenerator.generateExpressions(step);
  const stepParameterNames = dataType ? [dataType] : []

  let functionName:string = 'Given'
  if (stepType === 'Action') functionName = 'When'
  if (stepType === 'Outcome') functionName = 'Then'

  let implementation = "throw new Error('Not yet implemented')"

  const definitionChoices = generatedExpressions.map(
    (generatedExpression, index) => {
      const prefix = index === 0 ? '' : '// '
      const allParameterNames = ['world'].concat(
        generatedExpression.parameterNames,
        stepParameterNames
      )
      return `${prefix + functionName}('${escapeSpecialCharacters(
        generatedExpression
      )}', async function (${allParameterNames.join(', ')}) {\n`
    }
  )

  return (
    `${definitionChoices.join('')}  // Write code here that turns the phrase above into concrete actions\n` +
    `  ${implementation}\n` +
    '});'
  )

}

function escapeSpecialCharacters(generatedExpression: GeneratedExpression) {
  let source = generatedExpression.source
  // double up any backslashes because we're in a javascript string
  source = source.replace(/\\/g, '\\\\')
  // escape any single quotes because that's our quote delimiter
  source = source.replace(/'/g, "\\'")
  return source
}