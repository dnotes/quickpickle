import { defineParameterType } from "quickpickle";

/**
 * The parameter types of the web-spec grammar. All are registered at a negative priority,
 * so a project can override any of them.
 */

/** How steps describe most of a page: `"Save" button`, `".card" element`. */
export type NamedElement = { name:string, word:string }

const words = (...values:string[]) => new RegExp([...values].sort((a, b) => b.length - a.length).join('|'))

const type = (name:string, regexp:RegExp, transformer:(s:string) => any = (s) => s) => {
  defineParameterType({ name, regexp, transformer, useForSnippets: false }, -10)
}

type('namedElement', /(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*') [a-zA-Z][\w-]*/, (s):NamedElement => {
  const [, name, word] = s.match(/^["'](.*)["'] ([\w-]+)$/s)!
  return { name: name.replace(/\\(.)/g, '$1'), word }
})

type('elementProperty', words(
  'visible', 'hidden', 'clickable',
  'enabled', 'disabled',
  'editable', 'readonly',
  'required', 'optional',
  'valid', 'invalid',
  'empty',
  'checked', 'unchecked', 'indeterminate',
  'selected', 'unselected', 'current',
  'pressed', 'unpressed',
  'expanded', 'collapsed', 'modal',
  'busy',
  'open', 'closed',
  'playing', 'paused', 'muted', 'unmuted', 'ended',
  'focused', 'unfocused',
  'in the viewport', 'out of the viewport',
))

/** Becomes the options for Playwright's `locator.click()`. */
type('click', /(?:(?:ControlOrMeta|Control|Meta|Shift|Alt)-)*(?:double-|triple-)?(?:right-|middle-)?clicks?/, (s) => {
  const parts = s.split('-')
  const options:Record<string,any> = {}
  const modifiers = parts.filter(p => /^[A-Z]/.test(p))
  if (modifiers.length) options.modifiers = modifiers
  if (parts.includes('double')) options.clickCount = 2
  if (parts.includes('triple')) options.clickCount = 3
  if (parts.includes('right')) options.button = 'right'
  if (parts.includes('middle')) options.button = 'middle'
  return options
})

type('drag', /drags?|drops?/, (s) => s.replace(/s$/, ''))
type('compareText', words('be', 'contain', 'start with', 'end with'))
type('ordinal', /first|last|\d+(?:st|nd|rd|th)/)
type('pageProperty', words('url', 'title'))
type('browserProperty', words('browser', 'user agent'))
type('browserDialog', words('dialog', 'alert', 'confirm', 'prompt', 'beforeunload'))
type('networkStatus', words('online', 'offline', 'slow'))
type('direction', words('up', 'down', 'left', 'right'))
type('position', /center|(?:top|bottom|left|right) edge|(?:top|bottom) (?:left|right) corner/)
type('requestMethod', words('GET', 'POST', 'PUT', 'PATCH', 'DELETE'))
type('keys', /[A-Z]\S*(?: [A-Z]\S*)*/)
