import { expect } from 'vitest'
import { Given, Then, Before, defineParameterType } from 'quickpickle'

// These definitions are deliberately in the setup file itself (not imported),
// so with `isolate: false` this file runs again for every feature file.
defineParameterType({ name: 'isoColor', regexp: /red|blue/ })

Before(async (state) => {
  state.beforeCount = (state.beforeCount ?? 0) + 1
})

// Hooks made by a factory have identical source, but are different hooks
const logHook = (name:string) => async (state:any) => { state.hookLog = [...(state.hookLog ?? []), name] }
Before(logHook('one'))
Before(logHook('two'))

Given('the color is {isoColor}', (state, color) => {
  state.color = color
})

Then('the Before hook should have run once', (state) => {
  expect(state.beforeCount).toBe(1)
})

Then('both factory-made hooks should have run once', (state) => {
  expect(state.hookLog).toEqual(['one', 'two'])
})
