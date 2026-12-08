// A quick implementation of the web-spec grammar, to prove the spec's examples can pass and don't contradict
// each other. It is not the real 2.0 steps. Run it with `pnpm test:spec:reference`, and delete it when those exist.
import { Given, BeforeStep, After, defineParameterType } from 'quickpickle'
import { readFileSync } from 'node:fs'
import { AxeBuilder } from '@axe-core/playwright'
import { expect as base } from '@playwright/test'
const expect = base.configure({ timeout: 1000 })
const types = JSON.parse(readFileSync(new URL('../node_modules/@quickpickle/web-spec/parameter-types.json', import.meta.url), 'utf8'))
const esc = (s:string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
for (const [name, t] of Object.entries<any>(types)) {
  if (name === 'should') continue
  const regexp = new RegExp(t.regexp ?? [...t.values].sort((a:string, b:string) => b.length - a.length).map(esc).join('|'))
  defineParameterType({ name, regexp, transformer: (s:string) => s, useForSnippets: false })
}
// Dialogs are held open until a step answers them, and every other step fails straight away meanwhile.
const watched = new WeakSet()
const watch = (w:any, page:any) => { if (watched.has(page)) return; watched.add(page); page.on('dialog', (d:any) => { w.__dialog = d }); page.on('download', (d:any) => { (w.__downloads ??= []).push(d) }) }
const sleep = (ms:number) => new Promise((r) => setTimeout(r, ms))
async function act(w:any, fn:()=>Promise<any>) {
  watch(w, w.fullPage)
  w.__dialog = null
  const done = fn().then(() => 'done')
  for (;;) {
    const first = await Promise.race([done, sleep(10)])
    if (first === 'done') return
    if (w.__dialog) { done.catch(() => {}); return }
  }
}
BeforeStep(async (w:any) => {
  if (w.__dialog && !/browser/.test(w.info.step)) {
    throw new Error(`A browser ${w.__dialog.type()} is open ("${w.__dialog.message()}"). Accept or dismiss it first.`)
  }
})
After(async (w:any) => {
  const open = w.__dialog
  if (!open) return
  w.__dialog = null
  await open.dismiss().catch(() => {})
  throw new Error(`A browser ${open.type()} was left open ("${open.message()}").`)
})
// A dialog can open a moment after the key press or click that caused it.
const dialog = async (w:any, kind:string) => {
  for (let i = 0; i < 25 && !w.__dialog; i++) await sleep(20)
  const d = w.__dialog
  if (!d || (kind !== 'dialog' && d.type() !== kind)) throw new Error(`No browser ${kind} is open.`)
  return d
}
const parse = (s:string) => { const m = s.match(/^(["'])(.*)\1 ([\w-]+)$/s)!; return { name: m[2].replace(/\\(.)/g, '$1'), word: m[3] } }
const FORM = 'input,textarea,select,[contenteditable],[role=textbox],[role=searchbox],[role=spinbutton],[role=slider],[role=combobox],[role=listbox],[role=checkbox],[role=radio],[role=switch]'
const ROLES = new Set('alert alertdialog application article banner blockquote button caption cell checkbox code columnheader combobox complementary contentinfo definition deletion dialog directory document emphasis feed figure form generic grid gridcell group heading img insertion link list listbox listitem log main mark marquee math menu menubar menuitem menuitemcheckbox menuitemradio meter navigation none note option paragraph presentation progressbar radio radiogroup region row rowgroup rowheader scrollbar search searchbox separator slider spinbutton status strong subscript superscript switch tab table tablist tabpanel term textbox time timer toolbar tooltip tree treegrid treeitem'.split(' '))
function parts(base:any, s:string, includeHidden=false) {
  let { name, word } = parse(s)
  if (word === 'image') word = 'img'
  if (word === 'element') return { partial: base.locator(name), exact: base.locator(name) }
  if (['iframe','video','audio'].includes(word)) {
    const tag = (exact:boolean) => {
      const m = `[title${exact ? '' : '*'}=${JSON.stringify(name)} i],[aria-label${exact ? '' : '*'}=${JSON.stringify(name)} i]`
      return base.locator(word).and(base.locator(m))
    }
    return { partial: tag(false), exact: tag(true) }
  }
  if (word === 'input') {
    const form = base.page ? base.page().locator(FORM) : base.locator(FORM)
    const by = (exact:boolean) => base.getByLabel(name, { exact }).or(base.getByPlaceholder(name, { exact })).or(base.locator(`[aria-placeholder=${JSON.stringify(name)}]`)).and(form)
    return { partial: by(false), exact: by(true) }
  }
  if (!ROLES.has(word)) throw new Error(`Invalid ARIA role: ${word}`)
  const r = (o:any) => base.getByRole(word, { includeHidden, ...o })
  const whole = new RegExp(`^\\s*${esc(name)}\\s*$`, 'i')
  // Playwright doesn't name <progress> or <meter> from their <label>, so labels are looked up as well.
  return { partial: r({ name }).or(r({}).filter({ hasText: name })).or(r({}).and(base.getByLabel(name))), exact: r({ name, exact: true }).or(r({}).filter({ hasText: whole })) }
}
async function find(world:any, s:string, { hidden=false, wait=true, base=undefined as any }={}) {
  const b = base ?? world.page
  const { partial, exact } = parts(b, s, hidden)
  if (wait) await exact.or(partial).first().waitFor({ state: 'attached', timeout: 800 }).catch(() => {})
  return (await exact.count()) > 0 ? exact : partial
}
// Where to look inside something: an iframe's contents are in another document.
const inside_ = async (w:any, s:string) => { const l = await find(w, s); return parse(s).word === 'iframe' ? l.contentFrame().locator('body') : l }
const nth = (l:any, o:string) => o === 'first' ? l.first() : o === 'last' ? l.last() : l.nth(parseInt(o) - 1)
const neg = (should:boolean) => should === false
const CHECK = { Control: 'Control', Meta: 'Meta', ControlOrMeta: 'ControlOrMeta', Shift: 'Shift', Alt: 'Alt' } as any
function clickOptions(s:string) {
  const bits = s.split('-'); const o:any = {}; const mods = bits.filter(b => CHECK[b]); if (mods.length) o.modifiers = mods
  if (bits.includes('double')) o.clickCount = 2; if (bits.includes('triple')) o.clickCount = 3
  if (bits.includes('right')) o.button = 'right'; if (bits.includes('middle')) o.button = 'middle'
  return o
}
const read = (l:any) => l.evaluate((e:any) => String(['INPUT','TEXTAREA','SELECT','PROGRESS','METER'].includes(e.tagName) ? e.value : e.getAttribute('aria-valuenow') ?? e.textContent).trim())
async function compare(world:any, get:()=>Promise<string>, how:string, expected:string, not:boolean) {
  const test = (v:string) => how === 'be' ? v === expected : how === 'contain' ? v.includes(expected) : how === 'start with' ? v.startsWith(expected) : v.endsWith(expected)
  await world.expect.poll(async () => test(await get().catch(() => { throw new Error('not found') }))).toBe(!not)
}
const flag = (fn:(e:any)=>boolean) => async (w:any, l:any, not:boolean) => {
  await w.expect(l).toHaveCount(1)
  await w.expect.poll(() => l.evaluate(fn)).toBe(!not)
}
const PROPS:Record<string,(w:any,l:any,n:boolean)=>Promise<void>> = {
  visible: (w,l,n) => n ? w.expect(l.locator('visible=true')).toHaveCount(0) : w.expect(l).toBeVisible(),
  hidden: (w,l,n) => n ? w.expect(l).toBeVisible() : w.expect(l.locator('visible=true')).toHaveCount(0),
  enabled: (w,l,n) => n ? w.expect(l).toBeDisabled() : w.expect(l).toBeEnabled(),
  disabled: (w,l,n) => n ? w.expect(l).toBeEnabled() : w.expect(l).toBeDisabled(),
  editable: (w,l,n) => n ? w.expect(l).not.toBeEditable() : w.expect(l).toBeEditable(),
  readonly: (w,l,n) => n ? w.expect(l).toBeEditable() : w.expect(l).not.toBeEditable(),
  empty: (w,l,n) => n ? w.expect(l).not.toBeEmpty() : w.expect(l).toBeEmpty(),
  checked: (w,l,n) => n ? w.expect(l).not.toBeChecked() : w.expect(l).toBeChecked(),
  unchecked: (w,l,n) => n ? w.expect(l).toBeChecked({ checked: true }) : w.expect(l).toBeChecked({ checked: false }),
  indeterminate: (w,l,n) => n ? w.expect(l).not.toBeChecked({ indeterminate: true }) : w.expect(l).toBeChecked({ indeterminate: true }),
  focused: (w,l,n) => n ? w.expect(l).not.toBeFocused() : w.expect(l).toBeFocused(),
  unfocused: (w,l,n) => n ? w.expect(l).toBeFocused() : w.expect(l).not.toBeFocused(),
  required: flag(e => e.required || e.getAttribute('aria-required') === 'true'),
  optional: flag(e => !(e.required || e.getAttribute('aria-required') === 'true')),
  invalid: flag(e => e.matches(':invalid') || e.getAttribute('aria-invalid') === 'true'),
  valid: flag(e => !(e.matches(':invalid') || e.getAttribute('aria-invalid') === 'true')),
  selected: flag(e => e.selected === true || e.getAttribute('aria-selected') === 'true'),
  current: flag(e => !!e.getAttribute('aria-current') && e.getAttribute('aria-current') !== 'false'),
  open: flag(e => { if (e.open === undefined && !e.popover) throw new Error('This can\'t be open or closed.'); return e.popover ? e.matches(':popover-open') : e.open === true }),
  closed: flag(e => { if (e.open === undefined && !e.popover) throw new Error('This can\'t be open or closed.'); return e.popover ? !e.matches(':popover-open') : e.open === false }),
  busy: flag(e => e.getAttribute('aria-busy') === 'true'),
  unselected: flag(e => !(e.selected === true || e.getAttribute('aria-selected') === 'true')),
  pressed: flag(e => { if (!e.hasAttribute('aria-pressed')) throw new Error('This is not a toggle button.'); return e.getAttribute('aria-pressed') === 'true' }),
  unpressed: flag(e => { if (!e.hasAttribute('aria-pressed')) throw new Error('This is not a toggle button.'); return e.getAttribute('aria-pressed') === 'false' }),
  clickable: async (w,l,n) => { await w.expect.poll(() => l.first().click({ trial: true, timeout: 300 }).then(() => true, () => false)).toBe(!n) },
  'out of the viewport': (w,l,n) => n ? w.expect(l).toBeInViewport() : w.expect(l).not.toBeInViewport(),
  modal: flag(e => e.matches(':modal') || e.getAttribute('aria-modal') === 'true'),
  playing: async (w,l,n) => { await onlyMedia(l); await w.expect.poll(() => l.evaluate((e:any) => !e.paused && !e.ended)).toBe(!n) },
  paused: async (w,l,n) => { await onlyMedia(l); await w.expect.poll(() => l.evaluate((e:any) => e.paused && !e.ended)).toBe(!n) },
  ended: async (w,l,n) => { await onlyMedia(l); await w.expect.poll(() => l.evaluate((e:any) => e.ended)).toBe(!n) },
  muted: async (w,l,n) => { await onlyMedia(l); await w.expect.poll(() => l.evaluate((e:any) => e.muted)).toBe(!n) },
  unmuted: async (w,l,n) => { await onlyMedia(l); await w.expect.poll(() => l.evaluate((e:any) => !e.muted)).toBe(!n) },
  expanded: flag(e => e.getAttribute('aria-expanded') === 'true'),
  collapsed: flag(e => e.getAttribute('aria-expanded') === 'false'),
  'in the viewport': (w,l,n) => n ? w.expect(l).not.toBeInViewport() : w.expect(l).toBeInViewport(),
}
const prop = async (world:any, s:string, should:string, p:string, base?:any) => {
  const hidden = ['visible','hidden','open','closed','modal','playing','paused','ended','muted','unmuted'].includes(p)
  const l = await find(world, s, { hidden, base })
  if (!PROPS[p]) throw new Error(`No reference for ${p}`)
  await PROPS[p](world, l, neg(should))
}
Given('I {should} see {string}', async function (w:any, sh, t) {
  const l = w.page.getByText(t).locator('visible=true')
  if (neg(sh)) await w.expect(l).toHaveCount(0); else await w.expect(l.first()).toBeAttached()
})
Given('{string} {should} be on the page', async function (w:any, t, sh) {
  const l = w.page.getByText(t).locator('visible=true')
  if (neg(sh)) await w.expect(l).toHaveCount(0); else await w.expect(l.first()).toBeAttached()
})
const inside = async (w:any, t:string, sh:string, r:string) => {
  const base = await inside_(w, r)
  const l = base.getByText(t)
  if (neg(sh)) await w.expect(l).toHaveCount(0); else await w.expect(l.first()).toBeAttached()
}
Given('{string} {should} be in/on a/an/the {namedElement}', async function (w:any, t, sh, r) { await inside(w, t, sh, r) })
Given('a/an/the {namedElement} {should} be in/on a/an/the {namedElement}', async function (w:any, s, sh, r) {
  const base = await inside_(w, r); const l = await find(w, s, { base, wait: !neg(sh) })
  if (neg(sh)) await w.expect(l).toHaveCount(0); else await w.expect(l.first()).toBeAttached()
})
Given('a/an/the {namedElement} {should} exist', async function (w:any, s, sh) {
  const l = await find(w, s, { hidden: true, wait: !neg(sh) })
  if (neg(sh)) await w.expect(l).toHaveCount(0); else await w.expect(l.first()).toBeAttached()
})
Given('a/an/the hidden {namedElement} {should} exist', async function (w:any, s, sh) {
  const l = (await find(w, s, { hidden: true, wait: !neg(sh) })).locator('visible=false')
  if (neg(sh)) await w.expect(l).toHaveCount(0); else await w.expect(l.first()).toBeAttached()
})
Given('{int} {namedElement} {should} exist', async function (w:any, n, s, sh) {
  const p = parse(s); const word = p.word.endsWith('xes') ? p.word.slice(0,-2) : p.word.replace(/s$/, '')
  const l = await find(w, `"${p.name}" ${word}`, { hidden: true })
  if (neg(sh)) await w.expect(l).not.toHaveCount(n); else await w.expect(l).toHaveCount(n)
})
Given('a/an/the {namedElement} {should} be {elementProperty}', async function (w:any, s, sh, p) { await prop(w, s, sh, p) })
Given('the {ordinal} {namedElement} {should} be {elementProperty}', async function (w:any, o, s, sh, p) {
  const l = nth(await find(w, s), o); await PROPS[p](w, l, neg(sh))
})
Given('a/an/the {namedElement} {should} {compareText} {string}', async function (w:any, s, sh, how, ex) {
  const l = await find(w, s); await w.expect(l.first()).toBeAttached(); await compare(w, () => read(l), how, ex, neg(sh))
})
Given('the {ordinal} {namedElement} {should} exist', async function (w:any, o, s, sh) { const l = nth(await find(w, s, { hidden: true }), o); if (neg(sh)) await w.expect(l).toHaveCount(0); else await w.expect(l).toBeAttached() })
Given('the {ordinal} {namedElement} {should} {compareText} {string}', async function (w:any, o, s, sh, how, ex) {
  const l = nth(await find(w, s), o); await compare(w, () => read(l), how, ex, neg(sh))
})
Given('the {pageProperty} {should} {compareText} {string}', async function (w:any, k, sh, how, ex) {
  await compare(w, async () => k === 'url' ? w.page.url() : w.page.title(), how, ex, neg(sh))
})
Given('a/an/the {namedElement} {should} have the {string} attribute', async function (w:any, s, sh, a) {
  const l = await find(w, s); if (neg(sh)) await w.expect(l).not.toHaveAttribute(a); else await w.expect(l).toHaveAttribute(a)
})
Given('the {string} attribute of a/an/the {namedElement} {should} {compareText} {string}', async function (w:any, a, s, sh, how, ex) {
  const l = await find(w, s); await compare(w, async () => (await l.getAttribute(a)) ?? '', how, ex, neg(sh))
})
Given('a/an/the {namedElement} {should} have the {string} class', async function (w:any, s, sh, c) {
  const l = await find(w, s); if (neg(sh)) await w.expect(l).not.toContainClass(c); else await w.expect(l).toContainClass(c)
})
Given('I {click} {string}', async function (w:any, c, t) { await act(w, () => w.page.getByText(t).first().click(clickOptions(c))) })
Given('I {click} a/an/the {namedElement}', async function (w:any, c, s) { const l = await find(w, s); await act(w, () => l.click(clickOptions(c))) })
Given('I {click} a/an/the {namedElement} in/on a/an/the {namedElement}', async function (w:any, c, s, r) {
  const l = await find(w, s, { base: await inside_(w, r) }); await act(w, () => l.click(clickOptions(c)))
})
Given('I {click} {string} in/on a/an/the {namedElement}', async function (w:any, c, t, r) {
  const l = (await inside_(w, r)).getByText(t).first(); await act(w, () => l.click(clickOptions(c)))
})
Given('I {click} the {ordinal} {namedElement}', async function (w:any, c, o, s) { const l = nth(await find(w, s), o); await act(w, () => l.click(clickOptions(c))) })
Given('I am looking at a/an/the {namedElement}', async function (w:any, s) { const l = await inside_(w, s); await l.first().waitFor({ state: 'attached', timeout: 800 }); w.setRegion(l, s) })
Given('I am looking at the {ordinal} {namedElement}', async function (w:any, o, s) { const l = nth(await find(w, s), o); await l.waitFor({ state: 'attached', timeout: 800 }); w.setRegion(l, s) })
Given('I am looking at the full page', async function (w:any) { w.clearRegion() })
async function enter(w:any, l:any, value:string) {
  await l.first().waitFor({ state: 'attached', timeout: 800 })
  const info = await l.first().evaluate((e:any) => ({ tag: e.tagName, type: e.type, role: e.getAttribute('role'), list: e.getAttribute('aria-controls') }))
  if (info.tag === 'SELECT') return l.selectOption(value.split(/\s*,\s*/).map((label) => ({ label })))
  if (info.role === 'combobox' && info.list === null || info.role === 'combobox') {
    await l.click()
    return w.page.getByRole('option', { name: value }).first().click()
  }
  if (info.role === 'listbox') return l.getByRole('option', { name: value }).click()
  if (['radiogroup','group'].includes(info.role) || info.tag === 'FIELDSET') return l.getByRole('radio', { name: value }).check()
  return l.fill(value)
}
Given('I enter/select/choose {string} in/for/from a/an/the {namedElement}', async function (w:any, v, s) { await enter(w, await find(w, s), v) })
Given('I enter/select/choose {string} in/for/from the {ordinal} {namedElement}', async function (w:any, v, o, s) { await enter(w, nth(await find(w, s), o), v) })
Given('I enter/select/choose {string} in/for/from a/an/the {namedElement} in/on a/an/the {namedElement}', async function (w:any, v, s, r) {
  await enter(w, await find(w, s, { base: await inside_(w, r) }), v)
})
Given('I enter the following in/for a/an/the {namedElement}:', async function (w:any, s, doc) { await enter(w, await find(w, s), doc.toString()) })
Given('I enter the following:', async function (w:any, table) {
  for (const [name, word, value] of table.raw()) await enter(w, await find(w, `"${name}" ${word}`), value)
})
Given('I blur a/an/the {namedElement}', async function (w:any, s) { await (await find(w, s)).blur() })
Given('I hover over a/an/the {namedElement}', async function (w:any, s) { await (await find(w, s)).hover() })
Given('I scroll to a/an/the {namedElement}', async function (w:any, s) { await (await find(w, s)).scrollIntoViewIfNeeded() })
const wheel = async (w:any, d:string, n:number) => { await w.fullPage.mouse.wheel(d === 'right' ? n : d === 'left' ? -n : 0, d === 'down' ? n : d === 'up' ? -n : 0) }
Given('I scroll {direction}', async function (w:any, d) { await wheel(w, d, 100) })
Given('I scroll {direction} {int} pixels', async function (w:any, d, n) { await wheel(w, d, n) })
const box = async (l:any) => { await l.first().waitFor({ state: 'visible', timeout: 800 }); return l.boundingBox() }
const middle = (b:any) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 })
const spot = (b:any, p:string) => {
  const inset = 2, c = middle(b)
  const x = /left/.test(p) ? b.x + inset : /right/.test(p) ? b.x + b.width - inset : c.x
  const y = /top/.test(p) ? b.y + inset : /bottom/.test(p) ? b.y + b.height - inset : c.y
  return { x, y }
}
const pickUp = async (w:any, l:any) => { const a = middle(await box(l)); await w.fullPage.mouse.move(a.x, a.y); await w.fullPage.mouse.down(); w.__holding = true; return a }
const moveTo = async (w:any, to:any) => { const m = w.fullPage.mouse; await m.move(to.x - 3, to.y - 3, { steps: 4 }); await m.move(to.x, to.y, { steps: 4 }) }
const letGo = async (w:any) => { await w.fullPage.mouse.up(); w.__holding = false; await sleep(30) }
const dragTo = async (w:any, kind:string, s:string, target:string, place='center') => {
  const l = await find(w, s), t = await find(w, target); const b = await box(t); if (!b) throw new Error('Nowhere to drop it.')
  await pickUp(w, l); await moveTo(w, spot(b, place)); if (kind === 'drop') await letGo(w)
}
Given('I {drag} a/an/the {namedElement} to/on a/an/the {namedElement}', async function (w:any, k, s, t) { await dragTo(w, k, s, t) })
Given('I {drag} a/an/the {namedElement} to/on the {position} of a/an/the {namedElement}', async function (w:any, k, s, p, t) { await dragTo(w, k, s, t, p) })
Given('I {drag} a/an/the {namedElement} {int} pixels {direction}', async function (w:any, k, s, n, d) {
  const a = await pickUp(w, await find(w, s))
  await w.fullPage.mouse.move(a.x + (d === 'right' ? n : d === 'left' ? -n : 0), a.y + (d === 'down' ? n : d === 'up' ? -n : 0), { steps: 4 })
  if (k === 'drop') await letGo(w)
})
Given('I drop it', async function (w:any) { if (!w.__holding) throw new Error('Nothing is being held.'); await letGo(w) })
const board = async (w:any) => { await w.browserContext.grantPermissions(['clipboard-read', 'clipboard-write']); return w.fullPage }
const key = (w:any, k:string) => w.fullPage.keyboard.press(k)
Given('the clipboard contains {string}', async function (w:any, t) { const p = await board(w); await p.evaluate((x:string) => navigator.clipboard.writeText(x), t) })
Given('the clipboard {should} {compareText} {string}', async function (w:any, sh, how, ex) { const p = await board(w); await compare(w, () => p.evaluate(() => navigator.clipboard.readText()), how, ex, neg(sh)) })
Given('I select all', async function (w:any) { await key(w, 'ControlOrMeta+A') })
const selectIn = async (l:any) => { await l.evaluate((e:any) => { if (e.select) { e.focus(); e.select() } else { const r = document.createRange(); r.selectNodeContents(e); const s = getSelection()!; s.removeAllRanges(); s.addRange(r) } }) }
Given('I select all in a/an/the {namedElement}', async function (w:any, s) { await selectIn(await find(w, s)) })
Given('I copy the selection', async function (w:any) { await board(w); await key(w, 'ControlOrMeta+C') })
Given('I cut the selection', async function (w:any) { await board(w); await key(w, 'ControlOrMeta+X') })
Given('I copy the text in/from a/an/the {namedElement}', async function (w:any, s) { await board(w); await selectIn(await find(w, s)); await key(w, 'ControlOrMeta+C') })
Given('I paste from the clipboard', async function (w:any) { await board(w); await key(w, 'ControlOrMeta+V') })
Given('I paste the clipboard into a/an/the {namedElement}', async function (w:any, s) { await board(w); await (await find(w, s)).focus(); await key(w, 'ControlOrMeta+V') })
const shot = (w:any, n:string) => `${w.screenshotDir}/${n}.png`
Given('I take a screenshot', async function (w:any) { await w.screenshot() })
Given('I take a {string} screenshot', async function (w:any, name) { await w.screenshot({ name }) })
Given('I take a screenshot of a/an/the {namedElement}', async function (w:any, s) { const locator = await find(w, s); await locator.first().waitFor({ timeout: 800 }); await w.screenshot({ locator }) })
Given('I take a {string} screenshot of a/an/the {namedElement}', async function (w:any, name, s) { const locator = await find(w, s); await locator.first().waitFor({ timeout: 800 }); await w.screenshot({ locator, name }) })
const same = async (w:any, l:any, n:string) => { const { existsSync } = await import('node:fs'); if (!existsSync(shot(w, n))) throw new Error(`No screenshot named ${n}.`); await w.expectScreenshotMatch(l, shot(w, n)) }
Given('the {string} screenshot should match', async function (w:any, n) { await same(w, w.fullPage, n) }, 1)
Given('the {string} screenshot of a/an/the {namedElement} should match', async function (w:any, n, s) { await same(w, await find(w, s), n) }, 1)
Given('I focus a/an/the {namedElement}', async function (w:any, s) { const l = await find(w, s); await l.focus(); await w.expect(l).toBeFocused() })
Given('I clear a/an/the {namedElement}', async function (w:any, s) { await (await find(w, s)).clear() })
Given('I upload {string} to a/an/the {namedElement}', async function (w:any, f, s) { await (await find(w, s)).setInputFiles(f) })
const press = async (w:any, keys:string) => { for (const k of keys.split(' ')) await w.page.keyboard.press(k) }
Given('I press {keys}', async function (w:any, k) { await act(w, () => press(w, k)) })
Given('I press {keys} in a/an/the {namedElement}', async function (w:any, k, s) { const l = await find(w, s); await l.focus(); await press(w, k) })
const typed = async (l:any, t:string) => { await expect(l).toBeEditable(); await l.focus(); await l.evaluate((e:any) => { if (e.setSelectionRange) try { e.setSelectionRange(e.value.length, e.value.length) } catch {} }); await l.pressSequentially(t) }
Given('I type {string}', async function (w:any, t) { await w.page.keyboard.type(t) })
Given('I type {string} in/for a/an/the {namedElement}', async function (w:any, t, s) { await typed(await find(w, s), t) })
Given('I type the following:', async function (w:any, d) { await w.page.keyboard.type(d.toString()) })
Given('I type the following in/for a/an/the {namedElement}:', async function (w:any, s, d) { await typed(await find(w, s), d.toString()) })
const present = async (w:any, l:any, sh:boolean) => { const v = l.locator('visible=true'); if (neg(sh)) await w.expect(v).toHaveCount(0); else await w.expect(v.first()).toBeAttached() }
Given('I {should} see a/an/the {namedElement}', async function (w:any, sh, s) { await present(w, await find(w, s, { hidden: true, wait: !neg(sh) }), sh) })
Given('a/an/the {namedElement} {should} be on the page', async function (w:any, s, sh) { await present(w, await find(w, s, { hidden: true, wait: !neg(sh) }), sh) })
Given('I check a/an/the {namedElement}', async function (w:any, s) { await (await find(w, s)).check() })
Given('I uncheck a/an/the {namedElement}', async function (w:any, s) { await (await find(w, s)).uncheck() })
const isOpen = (w:any, kind:string) => !!w.__dialog && (kind === 'dialog' || w.__dialog.type() === kind)
Given('the browser {browserDialog} {should} be open', async function (w:any, kind, sh) { if (!neg(sh)) await dialog(w, kind).catch(() => {}); if (isOpen(w, kind) !== !neg(sh)) throw new Error(`The browser ${kind} is ${neg(sh) ? '' : 'not '}open.`) })
Given('the browser {browserDialog} {should} {compareText} {string}', async function (w:any, kind, sh, how, ex) { const m = (await dialog(w, kind)).message(); await compare(w, async () => m, how, ex, neg(sh)) })
const answer = async (w:any, fn:(d:any)=>Promise<any>, d:any) => { w.__dialog = null; await fn(d); await sleep(50) }
Given('I accept the browser {browserDialog}', async function (w:any, kind) { await answer(w, (d) => d.accept(), await dialog(w, kind)) })
Given('I dismiss the browser {browserDialog}', async function (w:any, kind) { await answer(w, (d) => d.dismiss(), await dialog(w, kind)) })
Given('I enter {string} in the browser prompt', async function (w:any, v) { await answer(w, (d) => d.accept(v), await dialog(w, 'prompt')) })
const tabs = (w:any) => w.browserContext.pages()
const useTab = async (w:any, p:any) => { watch(w, p); w.clearRegion(); w.identities.get(w.identity).page = p; await p.bringToFront(); await p.waitForLoadState() }
Given('{int} browser tab(s) {should} be open', async function (w:any, n, sh) {
  const check = w.expect.poll(() => tabs(w).length); if (neg(sh)) await check.not.toBe(n); else await check.toBe(n)
})
Given('I open a new browser tab', async function (w:any) { await useTab(w, await w.browserContext.newPage()) })
// A click returns before the browser has registered the tab it opened.
const settled = async (w:any) => { let n = tabs(w).length; for (let quiet = 0; quiet < 150; quiet += 10) { await sleep(10); if (tabs(w).length !== n) { n = tabs(w).length; quiet = 0 } } }
const waitTabs = async (w:any, test:(a:any[])=>any) => { await settled(w); for (let i = 0; i < 50; i++) { const r = await test(tabs(w)); if (r) return r; await sleep(20) } }
Given('I switch to the {ordinal} browser tab', async function (w:any, o) {
  const p = await waitTabs(w, (a) => o === 'first' ? a[0] : o === 'last' ? a.at(-1) : a[parseInt(o) - 1])
  if (!p) throw new Error(`There is no ${o} browser tab.`)
  await useTab(w, p)
})
Given('I switch to the {string} browser tab', async function (w:any, t) {
  const p = await waitTabs(w, async (a) => { for (const x of a) { if ((await x.title()).toLowerCase().includes(t.toLowerCase())) return x } })
  if (!p) throw new Error(`There is no "${t}" browser tab.`)
  await useTab(w, p)
})
Given('I close the browser tab', async function (w:any) {
  const a = tabs(w), i = a.indexOf(w.fullPage); await w.fullPage.close(); await useTab(w, a[Math.max(0, i - 1)])
})
const media = (l:any, fn:(e:any)=>any) => l.evaluate(fn)
const onlyMedia = async (l:any) => { const t = await l.first().evaluate((e:any) => e.tagName, undefined, { timeout: 800 }); if (!['VIDEO','AUDIO'].includes(t)) throw new Error('This only works on video and audio.') }
for (const [verb, fn] of Object.entries<(e:any)=>any>({ play: (e) => e.play(), pause: (e) => e.pause(), mute: (e) => { e.muted = true }, unmute: (e) => { e.muted = false } })) {
  Given(`I ${verb} a/an/the {namedElement}`, async function (w:any, s) { const l = await find(w, s, { hidden: true }); await onlyMedia(l); await media(l, fn) })
}
let offlineRoute:any, slowRoute:any
Given('the network is {networkStatus}', async function (w:any, status) {
  const c = w.browserContext
  await c.unroute('**/*').catch(() => {})
  await c.route('https://spec.test/**', (r:any) => r.fallback()).catch(() => {})
  await c.setOffline(status === 'offline')
  if (status === 'offline') await c.route('**/*', (r:any) => r.abort('internetdisconnected'))
  if (status === 'slow') await c.route('**/*', async (r:any) => { await sleep(600); await r.fallback() })
})
const requested = (w:any, u:string, o:any) => w.network.find((e:any) => urlMatches(e.url, u) && (!o.method || e.method === o.method) && (o.status === undefined || e.status === o.status))
const urlMatches = (url:string, p:string) => { if (url.includes(p)) return true; if (!/\*/.test(p)) return false; const re = p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000/g, '.*'); return new RegExp(`^${re}$`).test(url) }
const checkRequest = async (w:any, u:string, sh:boolean, o:any) => {
  if (neg(sh)) { await sleep(200); if (requested(w, u, o)) throw new Error(`There was a request to ${u}.`) }
  else await w.expect.poll(() => !!requested(w, u, o)).toBe(true)
}
Given('a request to {string} {should} have been made', async function (w:any, u, sh) { await checkRequest(w, u, sh, {}) })
Given('a {requestMethod} request to {string} {should} have been made', async function (w:any, method, u, sh) { await checkRequest(w, u, sh, { method }) })
Given('a request to {string} {should} have returned {int}', async function (w:any, u, sh, status) { await checkRequest(w, u, sh, { status }) })
Given('a {requestMethod} request to {string} {should} have returned {int}', async function (w:any, method, u, sh, status) { await checkRequest(w, u, sh, { method, status }) })
Given('I wait for a request to {string}', async function (w:any, u) { await checkRequest(w, u, true, {}) })
Given('I wait for a {requestMethod} request to {string}', async function (w:any, method, u) { await checkRequest(w, u, true, { method }) })
Given('the {browserProperty} {should} {compareText} {string}', async function (w:any, k, sh, how, ex) {
  const get = async () => k === 'browser' ? w.browser.browserType().name() : w.page.evaluate(() => navigator.userAgent)
  await compare(w, get, how, ex, neg(sh))
})
Given('the browser size is {word}', async function (w:any, name) {
  const size = w.worldConfig.browserSizes[name]
  if (!size) throw new Error(`Unknown browser size: ${name}`)
  const [width, height] = size.split('x').map(Number)
  await w.fullPage.setViewportSize({ width, height })
})
Given('the browser size is {int} x {int}', async function (w:any, width, height) { await w.fullPage.setViewportSize({ width, height }) })
Given('the {string} metatag {should} {compareText} {string}', async function (w:any, name, sh, how, ex) {
  const l = w.fullPage.locator(`meta[name=${JSON.stringify(name)}],meta[property=${JSON.stringify(name)}]`)
  await w.expect(l).toHaveCount(1); await compare(w, async () => (await l.getAttribute('content')) ?? '', how, ex, neg(sh))
}, 1)
const go = (w:any, fn:()=>Promise<any>) => act(w, fn)
Given('I go to the home page', async function (w:any) { await go(w, () => w.fullPage.goto('https://spec.test/')) })
Given('I go to {string}', async function (w:any, u) { await go(w, () => w.fullPage.goto(new URL(u, w.fullPage.url()).href)) })
Given('I go back', async function (w:any) { await go(w, () => w.fullPage.goBack()) })
Given('I go forward', async function (w:any) { await go(w, () => w.fullPage.goForward()) })
Given('I reload the page', async function (w:any) { await go(w, () => w.fullPage.reload()) })
Given('I load the {string} file', async function (w:any, f) {
  const { existsSync } = await import('node:fs'); const { resolve } = await import('node:path'); const path = resolve(f)
  if (!existsSync(path)) throw new Error(`No such file: ${f}`)
  await w.fullPage.route('file://**', (r:any) => r.fulfill({ contentType: 'text/plain', body: 'x' }))
  await w.fullPage.goto(`file://${path}`)
})
Given('I wait for a/an/the {namedElement} to be {elementProperty}', async function (w:any, s, p) { await prop(w, s, true as any, p) })
Given('I wait for a/an/the {namedElement} to exist', async function (w:any, s) { await w.expect((await find(w, s, { hidden: true })).first()).toBeAttached() })
Given('I wait for a/an/the {namedElement} to not exist', async function (w:any, s) { await w.expect(await find(w, s, { hidden: true, wait: false })).toHaveCount(0) })
Given('I wait for {string} to be visible/hidden', async function (w:any, t) {
  const l = w.page.getByText(t).locator('visible=true')
  if (w.info.step.endsWith('hidden')) await w.expect(l).toHaveCount(0); else await w.expect(l.first()).toBeAttached()
})
Given('I wait {int}ms', async function (w:any, n) { await sleep(n) })
Given('all accessibility tests should pass', async function (w:any) {
  const { violations } = await new AxeBuilder({ page: w.fullPage }).analyze()
  if (violations.length) throw new Error(violations.map((v:any) => v.help).join(', '))
})
const download = (w:any, name:string) => (w.__downloads ?? []).find((d:any) => d.suggestedFilename() === name)
Given('the {string} file {should} have been downloaded', async function (w:any, name, sh) {
  if (neg(sh)) { await sleep(200); if (download(w, name)) throw new Error(`${name} was downloaded.`) }
  else await w.expect.poll(() => !!download(w, name)).toBe(true)
})
Given('the downloaded {string} file {should} {compareText} {string}', async function (w:any, name, sh, how, ex) {
  await w.expect.poll(() => !!download(w, name)).toBe(true)
  const text = readFileSync(await download(w, name).path(), 'utf8')
  await compare(w, async () => text, how, ex, neg(sh))
})
