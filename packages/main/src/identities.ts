/**
 * Who is acting in a scenario: the people, roles and devices that it names with `{actor}`.
 * This is built only on QuickPickle's public API, and does nothing unless it's imported.
 */
// The package's own name, so that the built file shares QuickPickle's registries instead of copying them
import { AfterCall, BeforeCall, defineParameterType, extendParameterType, withStepStyle, type QuickPickleWorld, type StepCall } from 'quickpickle'

/** Whatever a world or a project keeps about one identity. */
export type Identity = Record<string,any>

/** A name without its article, so that "an admin" and "the admin" are the same identity. */
export const withoutArticle = (name:string) => name.replace(/^(?:a|an|the) /, '')

/** What `withIdentities` adds to a world. */
export interface Identities {
  identities: Map<string, any>
  _identity: string
  /** The current identity's name. It can only be set to one that exists. */
  identity: string
  /** Whether the current identity is the one every scenario starts with. */
  readonly isDefaultIdentity: boolean
  /** Makes an identity. Worlds override this to give it what it needs, such as a browser. */
  newIdentity(name:string): Promise<void>
  /** Changes the current identity, making it first if there's none by that name. */
  setIdentity(name:string): Promise<void>
  /** Runs something as another identity, then goes back to the current one. */
  withIdentity<T>(name:string|undefined, fn:() => Promise<T>): Promise<T>
  /** The error for using an identity that hasn't been set up. */
  missingIdentityMessage(name:string): string
}

/**
 * Adds identities to a world class.
 * @example setWorldConstructor(withIdentities(QuickPickleWorld))
 */
export function withIdentities<Base extends new (...args:any[]) => QuickPickleWorld>(Base:Base):Base & (new (...args:any[]) => InstanceType<Base> & Identities) {
  class WithIdentities extends Base {
    identities:Map<string, any> = new Map<string, Identity>([['default', {}]])
    _identity:string = 'default'

    /** The current identity's name. It can only be set to one that exists. */
    get identity():string {
      return this._identity
    }
    set identity(name:string) {
      name = withoutArticle(name)
      if (this.identities.has(name)) this._identity = name
      else throw new Error(`There is no identity "${name}"; please call \`await world.setIdentity('${name}')\` instead.`)
    }
    /** Whether the current identity is the one every scenario starts with. */
    get isDefaultIdentity() {
      return this._identity === 'default'
    }
    /** Makes an identity. Worlds override this to give it what it needs, such as a browser. */
    async newIdentity(name:string) {
      name = withoutArticle(name)
      if (!this.identities.has(name)) this.identities.set(name, {})
    }
    /** Changes the current identity, making it first if there's none by that name. */
    async setIdentity(name:string) {
      name = withoutArticle(name)
      if (!this.identities.has(name)) await this.newIdentity(name)
      this._identity = name
    }
    /** Runs something as another identity, then goes back to the current one. */
    async withIdentity<T>(name:string|undefined, fn:() => Promise<T>):Promise<T> {
      const target = withoutArticle(name ?? 'I')
      if (target === 'I' || target === this._identity) return fn()
      if (!this.identities.has(target)) throw new Error(this.missingIdentityMessage(target))
      const current = this._identity
      this._identity = target
      try { return await fn() }
      finally { this._identity = current }
    }
    missingIdentityMessage(name:string) {
      return `"${name}" has not been set up in this scenario.`
    }
  }
  return WithIdentities as any // TypeScript can't check a generic mixin against its declared type
}

// ================
// The {actor} parameter

const ANY_ARTICLE = '(?:a|an|the) '
// An article starting a name, written alone ("an ") or as a group ("(?:a|the) ")
const WRITTEN_ARTICLE = /(?<=^|\||\()(?:\((?:\?:)?((?:a|an|the)(?:\|(?:a|an|the))*)\)|(a|an|the)) /g

const warned = new Set<string>()
/** IDEs read a project's regexp as written, so it should say which articles work. */
const warnAboutArticles = (source:string) => {
  const incomplete = [...source.matchAll(WRITTEN_ARTICLE)].some(([, group, alone]) => {
    const articles = (group ?? alone).split('|')
    return !articles.includes('the') || !(articles.includes('a') || articles.includes('an'))
  })
  if (!incomplete || warned.has(source)) return
  warned.add(source)
  console.warn(`The {actor} parameter accepts any article where you wrote one, but your editor may not know that. To match, use:\n  /${source.replace(WRITTEN_ARTICLE, ANY_ARTICLE)}/`)
}

// A project only has to list its own names: "I" and "the user" always mean the current actor.
extendParameterType('actor', (definition) => {
  const sources = ([] as (string|RegExp)[]).concat(definition.regexp as any).map(r => r instanceof RegExp ? r.source : r)
  sources.forEach(warnAboutArticles)
  const names = sources.map(source => source
    .replace(WRITTEN_ARTICLE, ANY_ARTICLE)
    .replace(/(?<!\\)\((?!\?)/g, '(?:')) // a capturing group would change what the transformer receives
  const transform = definition.transformer as ((name:string) => any)|undefined
  return {
    ...definition,
    regexp: new RegExp([...names, 'I', `${ANY_ARTICLE}user`].join('|')),
    transformer: (written:string) => {
      const name = withoutArticle(written)
      if (name === 'I' || (name === 'user' && name !== written)) return 'I'
      return transform ? transform(name) : name
    },
    useForSnippets: false,
  }
})
defineParameterType({ name: 'actor', regexp: /I/ }, -10)

// ================
// Steps

BeforeCall({ name: 'identities', f: (world:any, call:StepCall) => {
  const { expression } = call
  if (typeof expression !== 'string' || !world.identities) return
  const types = [...expression.matchAll(/(?<!\\)\{([^}]*)\}/g)].map(match => match[1])
  // "I" becomes the current identity's name, before any switching
  call.args = call.args.map((value, i) => types[i] === 'actor' && value === 'I' ? world.identity : value)

  // A step that starts with an actor runs as them, and isn't passed the name
  if (!expression.startsWith('{actor}')) return
  const name = call.args.shift()
  if (name === world.identity) return
  if (!world.identities.has(name)) throw new Error(world.missingIdentityMessage(name))
  call.previousIdentity = world.identity
  world._identity = name
}})

AfterCall({ name: 'identities', f: (world:any, call:StepCall) => {
  if (call.previousIdentity !== undefined) world._identity = call.previousIdentity
}})

const { Given } = withStepStyle('world')

Given('I am (using ){actor}', async function (world:any, name:string) {
  await world.setIdentity(name)
}, -10)
