// Breaks one step, as described by the MUTANT environment variable, without editing the step's source.
// vite.mutation.config.ts puts this around the step definitions. See tests/mutation/run.mjs.
import { BeforeStep } from 'quickpickle'

type Mutant = { expression:string, kind:string, param?:number, value?:any, to?:any, should?:boolean, shouldParam?:number, key?:string }

const mutant:Mutant|null = process.env.MUTANT ? JSON.parse(process.env.MUTANT) : null

function broken(f:(...args:any[]) => any, m:Mutant) {
  return async function (this:any, world:any, ...args:any[]) {
    const skip = () => f.call(this, world, ...args)
    switch (m.kind) {
      case 'baseline': return skip()
      case 'nothing': return
      // Runs in the identity that was current before the step switched to its actor.
      case 'ignore-actor': {
        const actor = world._identity
        world._identity = world.identityBeforeStep
        try { return await skip() }
        finally { world._identity = actor }
      }
      // Passes without checking, but only when `should` is this value and, if given, a parameter is this value.
      case 'always-pass':
        if (args[m.shouldParam!] === m.should && (m.param === undefined || args[m.param] === m.value)) return
        return skip()
      // Replaces a parameter, always or only when it has this value.
      case 'replace':
        if (m.value === undefined || args[m.param!] === m.value) args[m.param!] = m.to
        return skip()
      // Removes something from a parameter that is an object of options.
      case 'drop-option':
        args[m.param!] = { ...args[m.param!] }
        for (const key of m.key!.split(',')) delete args[m.param!][key]
        return skip()
      // Multiplies a number.
      case 'scale':
        args[m.param!] = args[m.param!] * 2
        return skip()
      // Finds the element by its text alone, whatever the word says it is.
      case 'ignore-word':
        args[m.param!] = { name: `:text("${args[m.param!].name}")`, word: 'element' }
        return skip()
      default: throw new Error(`Unknown kind of mutant: ${m.kind}`)
    }
  }
}

if (mutant?.kind === 'ignore-actor') BeforeStep(async (world:any) => { world.identityBeforeStep = world._identity })

export function mutate(steps:{ Given:(...args:any[]) => void }) {
  const define = (expression:string|RegExp, f:(...args:any[]) => any, priority?:number) => {
    steps.Given(expression, mutant?.expression === expression ? broken(f, mutant) : f, priority)
  }
  return { Given: define, When: define, Then: define }
}
