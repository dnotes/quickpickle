import { expect } from 'vitest'
import { AfterStep, Then, Given, QuickPickleWorld, defineParameterType, setWorldConstructor } from 'quickpickle'
import { withIdentities } from 'quickpickle/identities'

class World extends withIdentities(QuickPickleWorld) {
  async init() {
    await super.init()
    if (this.tagsMatch(['@bob'])) await this.newIdentity('Bob')
  }
}
setWorldConstructor(World)

defineParameterType({ name: 'actor', regexp: /Alice|Bob|Claude|(?:a|an|the) agent/ })

// Whatever happens in a step, the identity is back before AfterStep
AfterStep(async (world:World) => {
  if (world.info.step === 'Claude fails') expect(world.identity).toBe('default')
})

Given('a record for {actor}', async (world:World, name:string) => { world.identities.set(name, {}) })
Then('{actor} note(s) {string}', async (world:World, note:string) => { world.identities.get(world.identity)!.note = note })
Then('the note of {string} should be {string}', async (world:World, name:string, note:string) => { expect(world.identities.get(name).note).toBe(note) })
Then('I should be {string}', async (world:World, name:string) => { expect(world.identity).toBe(name) })
Then('{actor} meet(s) {actor} as {string} with {string}', async (world:World, other:string, runsAs:string, expected:string) => {
  expect(world.identity).toBe(runsAs)
  expect(other).toBe(expected)
})
Then('{actor} fail(s)', async () => { throw new Error('on purpose') })
