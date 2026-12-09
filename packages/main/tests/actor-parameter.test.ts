import { describe, expect, it, vi } from 'vitest'

const registered = vi.hoisted(() => ({ extension: undefined as any }))
vi.mock('quickpickle', () => ({
  BeforeCall: () => {},
  AfterCall: () => {},
  withStepStyle: () => ({ Given: () => {} }),
  defineParameterType: () => {},
  extendParameterType: (_name:string, extension:any) => { registered.extension = extension },
}))
await import('../src/identities')

const actor = (regexp:RegExp) => {
  const type = registered.extension({ name: 'actor', regexp })
  return (written:string) => new RegExp(`^(?:${type.regexp.source})$`).test(written) ? type.transformer(written) : null
}

describe('the {actor} parameter', () => {

  const read = actor(/Alice|(?:a|the) visitor|(?:an|the) agent/)

  it.each(['I', 'the user', 'a user'])('reads "%s" as the current actor', (written) => {
    expect(read(written)).toBe('I')
  })

  it.each(['a agent', 'an agent', 'the agent'])('reads "%s" as agent', (written) => {
    expect(read(written)).toBe('agent')
  })

  it.each(['the I', 'user', 'agent', 'the Alice'])('rejects "%s"', (written) => {
    expect(read(written)).toBeNull()
  })

  it('warns once about an article written only one way, with the line to use', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(actor(/an owner|Bob/)('the owner')).toBe('owner')
    actor(/an owner|Bob/)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('/(?:a|an|the) owner|Bob/')
    warn.mockRestore()
  })

  it('does not warn when "the" and "a" or "an" are both written', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    actor(/(?:a|the) guest|(?:an|the) editor|(?:(?:a|an|the) )?host/)
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

})
