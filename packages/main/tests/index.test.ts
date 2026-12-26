import { describe, expect, test, ResolvedConfig } from 'vitest'
import { explodeTags, quickpickle } from '../src/index'
import { explodeArray } from '../src/render'

describe('quickpickle plugin function', async () => {
  const passedConfig = {
    skipTags: ['@overwritten-skip'],
    todoTags: ['@real-todo'],
    explodeTags: 'chromium,firefox,webkit',
    worldConfig: {
      headless: false,
      slowMo: 50,
    }
  }

  const viteConfig = {
    quickpickle: { skipTags: ['@real-skip'] }
  }
  const plugin = quickpickle(passedConfig)

  // @ts-ignore because we just need to check that the config is resolved in our plugin
  plugin.configResolved(viteConfig)

  let feature1 = `
@overwritten-skip @skip
Feature: Test Feature

  @real-todo
  Scenario: Not skipped, but todo
    Given I run the tests

  @real-skip
  Scenario: Skipped
    Given I run the tests
`
  // @ts-ignore
  let output = await plugin.transform(feature1, 'test.feature')
  test('transform function overwrites default config with passed config, then vite config', () => {
    expect(output).toContain(`test.todo('Scenario: Not skipped, but todo`)
    expect(output).toContain(`test.skip('Scenario: Skipped`)
    expect(output).not.toContain(`describe.skip`)
  })
  test('transform function writes worldConfig to output', () => {
    expect(output).toContain(`"slowMo":50`)
    expect(output).toContain(`"headless":false`)
  })

  let feature2 = `
Feature: Exploding Tags
  @chromium @firefox @concurrent
  Scenario: Multiple browsers
    Given I run the tests
`
  // @ts-ignore
  let output2 = await plugin.transform(feature2, 'test.feature')
  test('exploding tags work as expected', () => {
    expect(output2).toMatch(/test\.concurrent[\s\S]+?test\.concurrent/m)
    expect(output2).toMatch(/I run the tests`, state, 5, 1, 1\)/m)
    expect(output2).toMatch(/I run the tests`, state, 5, 1, 2\)/m)
    expect(output2).not.toMatch(/test\.concurrent[\s\S]+?test\.concurrent[/s/S]+?test\.concurrent/m)
  })

})

describe('explodeArray function', () => {
  test('explode [1a,1b]', () => {
    expect(explodeArray([['@1a','@1b']])).toEqual([
      ['@1a'],
      ['@1b'],
    ])
  })
  test('explode [1a,1b],[]', () => {
    expect(explodeArray([['@1a','@1b'],[]])).toEqual([
      ['@1a'],
      ['@1b'],
    ])
  })
  test('explodeArray [1a,1b],[2a]', () => {
    expect(explodeArray([['@1a','@1b'], ['@2a']])).toEqual([
      ['@1a', '@2a'],
      ['@1b', '@2a'],
    ])
  })
  test('explodeArray [1a,1b],[2a,2b]', () => {
    expect(explodeArray([['@1a','@1b'], ['@2a', '@2b']])).toEqual([
      ['@1a', '@2a'],
      ['@1a', '@2b'],
      ['@1b', '@2a'],
      ['@1b', '@2b'],
    ])
  })
  test('explodeArray [1a,1b],[2a],[3a]', () => {
    expect(explodeArray([['@1a','@1b'], ['@2a'], ['@3a']])).toEqual([
      ['@1a', '@2a', '@3a'],
      ['@1b', '@2a', '@3a'],
    ])
  })
  test('explodeArray [1a,1b],[2a],[3a,3b]', () => {
    expect(explodeArray([['@1a','@1b'], ['@2a'], ['@3a','@3b']])).toEqual([
      ['@1a', '@2a', '@3a'],
      ['@1a', '@2a', '@3b'],
      ['@1b', '@2a', '@3a'],
      ['@1b', '@2a', '@3b'],
    ])
  })
  test('explodeArray [],[2a,2b],[3a,3b]', () => {
    expect(explodeArray([[], ['@2a', '@2b'], ['@3a','@3b']])).toEqual([
      ['@2a', '@3a'],
      ['@2a', '@3b'],
      ['@2b', '@3a'],
      ['@2b', '@3b'],
    ])
  })
  test('explodeArray [1a,1b],[2a,2b,2c],[3a,3b]', () => {
    expect(explodeArray([['@1a','@1b'], ['@2a','@2b','@2c'], ['@3a','@3b']])).toEqual([
      ['@1a', '@2a', '@3a'],
      ['@1a', '@2a', '@3b'],
      ['@1a', '@2b', '@3a'],
      ['@1a', '@2b', '@3b'],
      ['@1a', '@2c', '@3a'],
      ['@1a', '@2c', '@3b'],
      ['@1b', '@2a', '@3a'],
      ['@1b', '@2a', '@3b'],
      ['@1b', '@2b', '@3a'],
      ['@1b', '@2b', '@3b'],
      ['@1b', '@2c', '@3a'],
      ['@1b', '@2c', '@3b'],
    ])
  })
})

describe('explodeTags function', () => {
  test('simple nojs setup - explode [nojs,js]', () => {
    expect(explodeTags([['@nojs','@js']], ['@nojs', '@js'])).toEqual([
      ['@nojs'],
      ['@js'],
    ])
  })
  test('strange but valid nojs setup - explode [nojs,js]', () => {
    expect(explodeTags([['@nojs','@js'],[]], ['@nojs', '@js'])).toEqual([
      ['@nojs'],
      ['@js'],
    ])
  })
  describe('a tag in several groups', () => {
    const groups = [['@desktop', '@mobile', '@keyboard'], ['@dark', '@light', '@keyboard']]
    test('is one choice: chosen in one group, it is chosen in every group it is in', () => {
      expect(explodeTags(groups, ['@desktop', '@mobile', '@keyboard', '@dark', '@light'])).toEqual([
        ['@desktop', '@dark'],
        ['@desktop', '@light'],
        ['@mobile', '@dark'],
        ['@mobile', '@light'],
        ['@keyboard'],
      ])
    })
    test('the same, whichever group comes first', () => {
      expect(explodeTags([groups[1], groups[0]], ['@desktop', '@mobile', '@keyboard', '@dark', '@light'])).toEqual([
        ['@dark', '@desktop'],
        ['@dark', '@mobile'],
        ['@light', '@desktop'],
        ['@light', '@mobile'],
        ['@keyboard'],
      ])
    })
    test('a group whose only tags are shared can be left out of a run', () => {
      expect(explodeTags(groups, ['@mobile', '@keyboard'])).toEqual([['@mobile'], ['@keyboard']])
      expect(explodeTags(groups, ['@keyboard', '@dark'])).toEqual([['@keyboard'], ['@dark']])
      expect(explodeTags(groups, ['@keyboard'])).toEqual([['@keyboard']])
    })
    test('a tag in multiple explodeTags groups does not result in an extra run with no tags from either group', () => {
      const sizes = [['@mobile', '@tablet'], ['@js', '@nojs', '@tablet'], ['@api', '@html']]
      expect(explodeTags(sizes, ['@html', '@tablet'])).toEqual([['@tablet', '@html']])
      expect(explodeTags(sizes, ['@html', '@tablet', '@js', '@nojs'])).toEqual([['@tablet', '@html'], ['@js', '@html'], ['@nojs', '@html']])
    })
    test('a test with only the tags of one group explodes in that group alone', () => {
      expect(explodeTags(groups, ['@other', '@desktop', '@mobile'])).toEqual([['@other', '@desktop'], ['@other', '@mobile']])
    })
    test('two groups with the same tags explode as one', () => {
      expect(explodeTags([['@a', '@b'], ['@a', '@b']], ['@a', '@b'])).toEqual([['@a'], ['@b']])
    })
  })
  describe('common playwright setup', () => {
    let explodedTags = [
      ['@nojs', '@js'],
      ['@chromium', '@firefox', '@webkit'],
      ['@mobile', '@tablet', '@desktop', '@widescreen'],
    ]
    test('explode [nojs,js]', () => {
      expect(explodeTags(explodedTags, ['@nojs', '@js'])).toEqual([
        ['@nojs'],
        ['@js'],
      ])
    })
    test('explode [concurrent,sequential,nojs,js]', () => {
      expect(explodeTags(explodedTags, ['@concurrent','@sequential','@nojs','@js'])).toEqual([
        ['@concurrent','@sequential','@nojs'],
        ['@concurrent','@sequential','@js'],
      ])
    })
    test('explode [concurrent,nojs,js,sequential]', () => {
      expect(explodeTags(explodedTags, ['@concurrent','@nojs','@js','@sequential'])).toEqual([
        ['@concurrent','@sequential','@nojs'],
        ['@concurrent','@sequential','@js'],
      ])
    })
    test('explode [concurrent,nojs,js,sequential,webkit,mobile,desktop]', () => {
      expect(explodeTags(explodedTags, ['@concurrent','@nojs','@js','@sequential','@webkit','@mobile','@desktop'])).toEqual([
        ['@concurrent','@sequential','@nojs','@webkit','@mobile'],
        ['@concurrent','@sequential','@nojs','@webkit','@desktop'],
        ['@concurrent','@sequential','@js','@webkit','@mobile'],
        ['@concurrent','@sequential','@js','@webkit','@desktop'],
      ])
    })
    test('explode [nojs,js,othertag]', () => {
      expect(explodeTags(explodedTags, ['@nojs','@js','@othertag'])).toEqual([
        ['@othertag','@nojs'],
        ['@othertag','@js'],
      ])
    })
    test('explode [concurrent,nojs,js,sequential,mobile,tablet,desktop,firefox,chromium,screenshot,show-browser]', () => {
      expect(explodeTags(explodedTags, ['@concurrent', '@nojs', '@js', '@sequential', '@mobile', '@tablet', '@desktop', '@firefox', '@chromium', '@screenshot', '@show-browser'])).toEqual([
        ['@concurrent', '@sequential', '@screenshot', '@show-browser', '@nojs', '@chromium', '@mobile'],
        ['@concurrent', '@sequential', '@screenshot', '@show-browser', '@nojs', '@chromium', '@tablet'],
        ['@concurrent', '@sequential', '@screenshot', '@show-browser', '@nojs', '@chromium', '@desktop'],
        ['@concurrent', '@sequential', '@screenshot', '@show-browser', '@nojs', '@firefox', '@mobile'],
        ['@concurrent', '@sequential', '@screenshot', '@show-browser', '@nojs', '@firefox', '@tablet'],
        ['@concurrent', '@sequential', '@screenshot', '@show-browser', '@nojs', '@firefox', '@desktop'],
        ['@concurrent', '@sequential', '@screenshot', '@show-browser', '@js', '@chromium', '@mobile'],
        ['@concurrent', '@sequential', '@screenshot', '@show-browser', '@js', '@chromium', '@tablet'],
        ['@concurrent', '@sequential', '@screenshot', '@show-browser', '@js', '@chromium', '@desktop'],
        ['@concurrent', '@sequential', '@screenshot', '@show-browser', '@js', '@firefox', '@mobile'],
        ['@concurrent', '@sequential', '@screenshot', '@show-browser', '@js', '@firefox', '@tablet'],
        ['@concurrent', '@sequential', '@screenshot', '@show-browser', '@js', '@firefox', '@desktop'],
      ])
    })
  })
})
describe('step definition registration', () => {
  test('identical re-registrations from a later pass are ignored, but conflicting definitions are still ambiguous', async () => {
    const { addStepDefinition, findStepDefinitionMatch, nextRegistrationPass } = await import('../src/steps')
    const snippetData = { stepType:'Context' as const, dataType:'' }
    const register = () => addStepDefinition('a re-registered unit step', (state:any) => { state.ok = true })
    register()
    nextRegistrationPass() // e.g. the setup file runs again for the next feature file
    register()
    expect(() => findStepDefinitionMatch('a re-registered unit step', snippetData)).not.toThrow()
    addStepDefinition('a re-registered unit step', (state:any) => { state.different = true })
    expect(() => findStepDefinitionMatch('a re-registered unit step', snippetData)).toThrow(/Ambiguous step/)
  })

  test('identical definitions in the same pass are still ambiguous', async () => {
    const { addStepDefinition, findStepDefinitionMatch } = await import('../src/steps')
    const snippetData = { stepType:'Context' as const, dataType:'' }
    addStepDefinition('a duplicated unit step', () => {})
    addStepDefinition('a duplicated unit step', () => {})
    expect(() => findStepDefinitionMatch('a duplicated unit step', snippetData)).toThrow(/Ambiguous step/)
  })
})

describe('formatStack function', () => {
  test('rewrites the line number of an anonymous .feature frame', async () => {
    const { formatStack } = await import('../src/index')
    const stack = 'Error: boom\n    at /p/x.feature:54:19\n    at other.js:1:1'
    expect(formatStack(stack, '5').split('\n')[0]).toBe('    at /p/x.feature:5:1')
  })
  test('rewrites the line number of a named .feature frame (e.g. Background steps in initScenario)', async () => {
    const { formatStack } = await import('../src/index')
    const stack = 'Error: boom\n    at initScenario (/p/x.feature:37:3)\n    at /p/x.feature:54:19'
    expect(formatStack(stack, '5').split('\n')[0]).toBe('    at initScenario (/p/x.feature:5:1)')
  })
})

describe('overridable parameter types', async () => {
  const { addStepDefinition, defineParameterType, findStepDefinitionMatch } = await import('../src/steps')
  const snippetData = { stepType:'Context' as const, dataType:'' }
  const valueOf = (step:string) => findStepDefinitionMatch(step, snippetData).parameters[0]

  test('a step registered before its parameter type is defined matches once the type exists', () => {
    addStepDefinition('the early bird is {earlyBird}', () => {})
    defineParameterType({ name: 'earlyBird', regexp: /robin|wren/ })
    expect(valueOf('the early bird is wren')).toBe('wren')
  })

  test('a higher priority definition replaces the type, a lower one is ignored', () => {
    defineParameterType({ name: 'qpColor', regexp: /red|blue/ })
    addStepDefinition('the qp color is {qpColor}', () => {})
    expect(valueOf('the qp color is red')).toBe('red')

    defineParameterType({ name: 'qpColor', regexp: /green/, transformer: (s:string) => s.toUpperCase() }, 1)
    expect(valueOf('the qp color is green')).toBe('GREEN')
    expect(() => valueOf('the qp color is red')).toThrow(/Undefined/)

    defineParameterType({ name: 'qpColor', regexp: /purple/ }, 0)
    expect(() => valueOf('the qp color is purple')).toThrow(/Undefined/)
    expect(valueOf('the qp color is green')).toBe('GREEN')
  })

  test('an equal priority redefinition is a no-op if identical, and an error if different', () => {
    defineParameterType({ name: 'qpSize', regexp: /small|large/ })
    expect(() => defineParameterType({ name: 'qpSize', regexp: /small|large/ })).not.toThrow()
    expect(() => defineParameterType({ name: 'qpSize', regexp: /tiny/ })).toThrow(/already a parameter type with name qpSize/)
  })

  test('built-in Cucumber parameter types still work after the registry is rebuilt', () => {
    addStepDefinition('the qp count is {int}', () => {})
    expect(valueOf('the qp count is 42')).toBe(42)
  })
})

describe('built-in {should} parameter', async () => {
  const { addStepDefinition, defineParameterType, findStepDefinitionMatch } = await import('../src/steps')
  const snippetData = { stepType:'Context' as const, dataType:'' }
  test('transforms to a boolean', () => {
    addStepDefinition('the unit lamp {should} be lit', () => {})
    expect(findStepDefinitionMatch('the unit lamp should be lit', snippetData).parameters[0]).toBe(true)
    expect(findStepDefinitionMatch('the unit lamp SHOULD NOT be lit', snippetData).parameters[0]).toBe(false)
  })
  test('a user definition of {should} overrides the built-in without an error', () => {
    expect(() => defineParameterType({ name: 'should', regexp: /must not|must/, transformer: (s:string) => !s.includes('not') })).not.toThrow()
    addStepDefinition('the unit door {should} be open', () => {})
    expect(findStepDefinitionMatch('the unit door must not be open', snippetData).parameters[0]).toBe(false)
  })
})

describe('step definitions with undefined parameter types', async () => {
  const { addStepDefinition, findStepDefinitionMatch } = await import('../src/steps')
  const snippetData = { stepType:'Context' as const, dataType:'' }
  addStepDefinition('{unitAirport} is closed', () => {})
  addStepDefinition('the unit sky is blue', () => {})

  test('do not break the lookup for other steps', () => {
    expect(() => findStepDefinitionMatch('the unit sky is blue', snippetData)).not.toThrow()
  })
  test('are named when a step is undefined', () => {
    expect(() => findStepDefinitionMatch('JFK is closed', snippetData)).toThrow(/"\{unitAirport\} is closed" uses \{unitAirport\}/)
  })
})
