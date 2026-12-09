import type { Locator } from 'playwright';
import type { PlaywrightWorld } from './PlaywrightWorld.js';

/** Properties of elements that can be checked while hidden, so finding them has to include hidden ones. */
const INCLUDE_HIDDEN = new Set(['visible', 'hidden', 'open', 'closed', 'modal', 'playing', 'paused', 'ended', 'muted', 'unmuted'])

export const propertyIncludesHidden = (property:string) => INCLUDE_HIDDEN.has(property)

type Check = (world:PlaywrightWorld, locator:Locator, not:boolean) => Promise<void>

/** Reads something from the element, which has to be exactly one element, and retries until it's as expected. */
const flag = (read:(el:any) => boolean):Check => async (world, locator, not) => {
  await world.expect(locator).toHaveCount(1)
  await world.expect.poll(() => locator.evaluate(read)).toBe(!not)
}


/** The element has to be video or audio, for properties that only those have. */
const media = (read:(el:any) => boolean):Check => async (world, locator, not) => {
  const tag = await locator.first().evaluate((el:any) => el.tagName, undefined, { timeout: world.worldConfig.defaultTimeout })
  if (!['VIDEO', 'AUDIO'].includes(tag)) throw new Error('This only works on video and audio.')
  await world.expect.poll(() => locator.evaluate(read)).toBe(!not)
}

const CHECKS:Record<string,Check> = {
  // Any of the matches being visible counts, so that "hidden" and "not visible" are the same thing.
  visible: (w, l, n) => n ? w.expect(l.locator('visible=true')).toHaveCount(0) : w.expect(l.locator('visible=true').first()).toBeVisible(),
  hidden: (w, l, n) => n ? w.expect(l.locator('visible=true').first()).toBeVisible() : w.expect(l.locator('visible=true')).toHaveCount(0),
  clickable: async (w, l, n) => {
    await w.expect.poll(() => l.first().click({ trial: true, timeout: 300 }).then(() => true, () => false)).toBe(!n)
  },
  enabled: (w, l, n) => n ? w.expect(l).toBeDisabled() : w.expect(l).toBeEnabled(),
  disabled: (w, l, n) => n ? w.expect(l).toBeEnabled() : w.expect(l).toBeDisabled(),
  editable: (w, l, n) => n ? w.expect(l).not.toBeEditable() : w.expect(l).toBeEditable(),
  readonly: (w, l, n) => n ? w.expect(l).toBeEditable() : w.expect(l).not.toBeEditable(),
  required: flag((el) => el.required || el.getAttribute('aria-required') === 'true'),
  optional: flag((el) => !(el.required || el.getAttribute('aria-required') === 'true')),
  invalid: flag((el) => el.matches(':invalid') || el.getAttribute('aria-invalid') === 'true'),
  valid: flag((el) => !(el.matches(':invalid') || el.getAttribute('aria-invalid') === 'true')),
  empty: (w, l, n) => n ? w.expect(l).not.toBeEmpty() : w.expect(l).toBeEmpty(),
  checked: (w, l, n) => n ? w.expect(l).not.toBeChecked() : w.expect(l).toBeChecked(),
  // Indeterminate is a third state, so it isn't unchecked. Playwright counts it as not checked.
  unchecked: async (w, l, n) => {
    if (n) {
      await w.expect.poll(() => l.evaluate((el:any) => el.checked === true || el.indeterminate === true || ['true', 'mixed'].includes(el.getAttribute('aria-checked')))).toBe(true)
      return
    }
    await w.expect(l).toBeChecked({ checked: false })
    await w.expect(l).not.toBeChecked({ indeterminate: true })
  },
  indeterminate: (w, l, n) => n ? w.expect(l).not.toBeChecked({ indeterminate: true }) : w.expect(l).toBeChecked({ indeterminate: true }),
  selected: flag((el) => el.selected === true || el.getAttribute('aria-selected') === 'true'),
  unselected: flag((el) => !(el.selected === true || el.getAttribute('aria-selected') === 'true')),
  current: flag((el) => !!el.getAttribute('aria-current') && el.getAttribute('aria-current') !== 'false'),
  pressed: flag((el) => { if (!el.hasAttribute('aria-pressed')) throw new Error('This is not a toggle button.'); return el.getAttribute('aria-pressed') === 'true' }),
  unpressed: flag((el) => { if (!el.hasAttribute('aria-pressed')) throw new Error('This is not a toggle button.'); return el.getAttribute('aria-pressed') === 'false' }),
  expanded: flag((el) => el.tagName === 'DETAILS' ? el.open : el.getAttribute('aria-expanded') === 'true'),
  collapsed: flag((el) => el.tagName === 'DETAILS' ? !el.open : el.getAttribute('aria-expanded') === 'false'),
  modal: flag((el) => el.matches(':modal') || el.getAttribute('aria-modal') === 'true'),
  busy: flag((el) => el.getAttribute('aria-busy') === 'true'),
  open: flag((el) => { if (el.open === undefined && !el.popover) throw new Error(`This can't be open or closed.`); return el.popover ? el.matches(':popover-open') : el.open === true }),
  closed: flag((el) => { if (el.open === undefined && !el.popover) throw new Error(`This can't be open or closed.`); return el.popover ? !el.matches(':popover-open') : el.open === false }),
  playing: media((el) => !el.paused && !el.ended),
  paused: media((el) => el.paused && !el.ended),
  ended: media((el) => el.ended),
  muted: media((el) => el.muted),
  unmuted: media((el) => !el.muted),
  focused: (w, l, n) => n ? w.expect(l).not.toBeFocused() : w.expect(l).toBeFocused(),
  unfocused: (w, l, n) => n ? w.expect(l).toBeFocused() : w.expect(l).not.toBeFocused(),
  'in the viewport': (w, l, n) => n ? w.expect(l).not.toBeInViewport() : w.expect(l).toBeInViewport(),
  'out of the viewport': (w, l, n) => n ? w.expect(l).toBeInViewport() : w.expect(l).not.toBeInViewport(),
}

/** Expects an element to have a property from the grammar's {elementProperty}, or not to. */
export async function expectProperty(world:PlaywrightWorld, locator:Locator, property:string, should:boolean = true) {
  const check = CHECKS[property]
  if (!check) throw new Error(`Unknown element property: ${property}`)
  await check(world, locator, !should)
}
