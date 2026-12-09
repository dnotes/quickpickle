import { describe, expect, it } from 'vitest'
import { defineParameterType, extendParameterType } from '../src'
import { addStepDefinition, findStepDefinitionMatch } from '../src/steps'

const parameters = (text:string) => findStepDefinitionMatch(text).parameters

// Adds "me" to the names, and shouts the value
const extension = (definition:any) => ({
  ...definition,
  regexp: new RegExp(`me|${definition.regexp.source}`),
  transformer: (s:string) => s.toUpperCase(),
})

describe('extendParameterType', () => {

  it('applies to a type defined afterwards', () => {
    extendParameterType('pet', extension)
    defineParameterType({ name: 'pet', regexp: /cat/ })
    addStepDefinition('{pet} sleeps', () => {})
    expect(parameters('cat sleeps')).toEqual(['CAT'])
    expect(parameters('me sleeps')).toEqual(['ME'])
  })

  it('applies to a type defined already', () => {
    defineParameterType({ name: 'toy', regexp: /ball/ })
    addStepDefinition('{toy} rolls', () => {})
    expect(parameters('ball rolls')).toEqual(['ball'])
    extendParameterType('toy', extension)
    expect(parameters('ball rolls')).toEqual(['BALL'])
    expect(parameters('me rolls')).toEqual(['ME'])
  })

  it('applies to a definition that overrides another', () => {
    extendParameterType('food', extension)
    defineParameterType({ name: 'food', regexp: /fish/ }, -10)
    defineParameterType({ name: 'food', regexp: /rice/ })
    addStepDefinition('{food} cooks', () => {})
    expect(parameters('rice cooks')).toEqual(['RICE'])
    expect(parameters('me cooks')).toEqual(['ME'])
    expect(() => parameters('fish cooks')).toThrow()
  })

  it('lets the same definition be registered again', () => {
    extendParameterType('bed', extension)
    defineParameterType({ name: 'bed', regexp: /cot/ })
    expect(() => defineParameterType({ name: 'bed', regexp: /cot/ })).not.toThrow()
  })

})
