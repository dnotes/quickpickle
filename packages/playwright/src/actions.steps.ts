import { DataTable, withStepStyle } from "quickpickle";
import type { Locator } from 'playwright';
import type { NamedElement, PlaywrightWorld } from "./PlaywrightWorld.js";
import { withoutArticle } from 'quickpickle/identities'

// Always called world-first, whatever the project's stepStyle
const { Given, When } = withStepStyle('world')

// ================
// Navigation

When('{actor} go(es) to the home page', async function (world:PlaywrightWorld) {
  await world.action(() => world.fullPage.goto(world.baseUrl.toString()))
}, -10)
When('{actor} go(es) to {string}', async function (world:PlaywrightWorld, path) {
  // An address like "/x" goes from the host, wherever the page is, and one like "#x" goes from the current page.
  const base = path.startsWith('/') || world.fullPage.url().startsWith('about:') ? world.baseUrl : world.fullPage.url()
  await world.action(() => world.fullPage.goto(new URL(path, base).href))
}, -10)
When('{actor} load(s) the {string} file', async function (world:PlaywrightWorld, filepath) {
  const url = world.fullPath(filepath).replace(/^.*?\/+/, 'file:///')
  await world.action(() => world.fullPage.goto(url))
}, -10)
When('{actor} go(es) back', async function (world:PlaywrightWorld) {
  await world.action(() => world.fullPage.goBack())
}, -10)
When('{actor} go(es) forward', async function (world:PlaywrightWorld) {
  await world.action(() => world.fullPage.goForward())
}, -10)
When('{actor} reload(s) the page', async function (world:PlaywrightWorld) {
  await world.action(() => world.fullPage.reload())
}, -10)

// ================
// Browsers

const addBrowser = async (world:PlaywrightWorld, name:string) => {
  if (name !== 'I' && !world.identities.has(name)) await world.newIdentity(name)
}
Given('a browser for {actor}', addBrowser, -10)
Given('the following browsers:', async function (world:PlaywrightWorld, table:DataTable) {
  for (const [name] of table.raw()) await addBrowser(world, /^(?:I|(?:a|an|the) user)$/.test(name) ? 'I' : withoutArticle(name))
}, -10)

// ================
// Clicking, hovering, focusing

When('{actor} {click} {string}', async function (world:PlaywrightWorld, options, text) {
  const locator = await world.getTextTarget(world.page, text)
  await world.expectOneWithText(locator, text)
  await world.action(() => locator.click(options), locator)
}, -10)
When('{actor} {click} {string} in/on a/an/the {namedElement}', async function (world:PlaywrightWorld, options, text, region:NamedElement) {
  await world.withRegion(...await world.findRegion(region.name, region.word), async () => {
    const locator = await world.getTextTarget(world.page, text)
    await world.expectOneWithText(locator, text)
    await world.action(() => locator.click(options), locator)
  })
}, -10)
When('{actor} {click} a/an/the {namedElement}', async function (world:PlaywrightWorld, options, named:NamedElement) {
  const locator = await world.getNamed(named)
  await world.action(() => locator.click(options), locator)
}, -10)
When('{actor} {click} the {ordinal} {namedElement}', async function (world:PlaywrightWorld, options, ordinal, named:NamedElement) {
  const locator = world.nth(await world.getNamed(named, { several: true }), ordinal)
  await world.action(() => locator.click(options), locator)
}, -10)
When('{actor} {click} a/an/the {namedElement} in/on a/an/the {namedElement}', async function (world:PlaywrightWorld, options, named:NamedElement, region:NamedElement) {
  await world.withRegion(...await world.findRegion(region.name, region.word), async () => {
    const locator = await world.getNamed(named)
    await world.action(() => locator.click(options), locator)
  })
}, -10)
When('{actor} hover(s) over a/an/the {namedElement}', async function (world:PlaywrightWorld, named:NamedElement) {
  await (await world.getNamed(named)).hover()
}, -10)
When('{actor} focus(es) a/an/the {namedElement}', async function (world:PlaywrightWorld, named:NamedElement) {
  const locator = await world.getNamed(named)
  await locator.focus()
  await world.expect(locator).toBeFocused()
}, -10)
When('{actor} blur(s) a/an/the {namedElement}', async function (world:PlaywrightWorld, named:NamedElement) {
  await (await world.getNamed(named)).blur()
}, -10)
When('{actor} scroll(s) to a/an/the {namedElement}', async function (world:PlaywrightWorld, named:NamedElement) {
  await (await world.getNamed(named)).scrollIntoViewIfNeeded()
}, -10)

// ================
// Dragging

const inside = (box:Box, position:string) => {
  const margin = 2 // a couple of pixels inside the edge, so that it lands on the element
  const x = /left/.test(position) ? box.x + margin : /right/.test(position) ? box.x + box.width - margin : box.x + box.width / 2
  const y = /top/.test(position) ? box.y + margin : /bottom/.test(position) ? box.y + box.height - margin : box.y + box.height / 2
  return { x, y }
}
type Box = { x:number, y:number, width:number, height:number }

async function boxOf(world:PlaywrightWorld, locator:Locator):Promise<Box> {
  await locator.first().waitFor({ state: 'visible' })
  const box = await locator.boundingBox()
  if (!box) throw new Error(`There's nowhere to drag to or from: ${locator}`)
  return box
}
async function pickUp(world:PlaywrightWorld, locator:Locator) {
  const from = inside(await boxOf(world, locator), 'center')
  await world.fullPage.mouse.move(from.x, from.y)
  await world.fullPage.mouse.down()
  world.identityState.holding = true
  return from
}
async function letGo(world:PlaywrightWorld) {
  await world.fullPage.mouse.up()
  world.identityState.holding = false
}
async function dragTo(world:PlaywrightWorld, kind:string, named:NamedElement, target:NamedElement, position = 'center') {
  const locator = await world.getNamed(named)
  const to = inside(await boxOf(world, await world.getNamed(target)), position)
  await pickUp(world, locator)
  // Two moves, because a drag only starts on a move, and dragenter needs another one to follow it.
  await world.fullPage.mouse.move(to.x - 3, to.y - 3, { steps: 4 })
  await world.fullPage.mouse.move(to.x, to.y, { steps: 4 })
  if (kind === 'drop') await letGo(world)
}

When('{actor} {drag} a/an/the {namedElement} to/on a/an/the {namedElement}', async function (world:PlaywrightWorld, kind, named:NamedElement, target:NamedElement) {
  await dragTo(world, kind, named, target)
}, -10)
When('{actor} {drag} a/an/the {namedElement} to/on the {position} of a/an/the {namedElement}', async function (world:PlaywrightWorld, kind, named:NamedElement, position, target:NamedElement) {
  await dragTo(world, kind, named, target, position)
}, -10)
When('{actor} {drag} a/an/the {namedElement} {int} pixels {direction}', async function (world:PlaywrightWorld, kind, named:NamedElement, pixels, direction) {
  const from = await pickUp(world, await world.getNamed(named))
  const x = direction === 'right' ? pixels : direction === 'left' ? -pixels : 0
  const y = direction === 'down' ? pixels : direction === 'up' ? -pixels : 0
  await world.fullPage.mouse.move(from.x + x, from.y + y, { steps: 4 })
  if (kind === 'drop') await letGo(world)
}, -10)
When('{actor} drop(s) it', async function (world:PlaywrightWorld) {
  if (!world.identityState.holding) throw new Error('Nothing is being held.')
  await letGo(world)
}, -10)

// ================
// Forms

async function enter(world:PlaywrightWorld, locator:Locator, value:string) {
  await world.action(() => world.setValue(locator, value), locator)
}

When('{actor} enter/enters/select/selects/choose/chooses {string} in/for/from a/an/the {namedElement}', async function (world:PlaywrightWorld, value, named:NamedElement) {
  await enter(world, await world.getNamed(named), value)
}, -10)
When('{actor} enter/enters/select/selects/choose/chooses {string} in/for/from the {ordinal} {namedElement}', async function (world:PlaywrightWorld, value, ordinal, named:NamedElement) {
  await enter(world, world.nth(await world.getNamed(named, { several: true }), ordinal), value)
}, -10)
When('{actor} enter/enters/select/selects/choose/chooses {string} in/for/from a/an/the {namedElement} in/on a/an/the {namedElement}', async function (world:PlaywrightWorld, value, named:NamedElement, region:NamedElement) {
  await world.withRegion(...await world.findRegion(region.name, region.word), async () => {
    await enter(world, await world.getNamed(named), value)
  })
}, -10)
When('{actor} enter(s) the following in/for a/an/the {namedElement}:', async function (world:PlaywrightWorld, named:NamedElement, value) {
  await enter(world, await world.getNamed(named), value.toString())
}, -10)
When('{actor} enter(s) the following:', async function (world:PlaywrightWorld, table:DataTable) {
  for (const [name, word, value] of table.raw()) await enter(world, await world.getNamed({ name, word }), value)
}, -10)
When('{actor} check(s) a/an/the {namedElement}', async function (world:PlaywrightWorld, named:NamedElement) {
  const locator = await world.getNamed(named)
  await world.action(() => locator.check(), locator)
}, -10)
When('{actor} uncheck(s) a/an/the {namedElement}', async function (world:PlaywrightWorld, named:NamedElement) {
  const locator = await world.getNamed(named)
  await world.action(() => locator.uncheck(), locator)
}, -10)
When('{actor} clear(s) a/an/the {namedElement}', async function (world:PlaywrightWorld, named:NamedElement) {
  await (await world.getNamed(named)).clear()
}, -10)
When('{actor} upload(s) {string} to a/an/the {namedElement}', async function (world:PlaywrightWorld, filepath, named:NamedElement) {
  await (await world.getNamed(named)).setInputFiles(world.fullPath(filepath))
}, -10)

// ================
// Keyboard

/** pressSequentially reports success on a disabled field with nothing typed, so the field is checked first. */
async function typeIn(world:PlaywrightWorld, locator:Locator, text:string) {
  await world.expect(locator).toBeEditable()
  await locator.focus()
  await locator.evaluate((el:any) => {
    try { el.setSelectionRange?.(el.value.length, el.value.length) }
    catch(e) {} // not every input type has a text selection
  })
  await locator.pressSequentially(text, { delay: world.worldConfig.keyboardDelay })
}

When('{actor} type(s) {string}', async function (world:PlaywrightWorld, text) {
  await world.fullPage.keyboard.type(text, { delay: world.worldConfig.keyboardDelay })
}, -10)
When('{actor} type(s) {string} in/for a/an/the {namedElement}', async function (world:PlaywrightWorld, text, named:NamedElement) {
  await typeIn(world, await world.getNamed(named), text)
}, -10)
When('{actor} type(s) the following:', async function (world:PlaywrightWorld, text) {
  await world.fullPage.keyboard.type(text.toString(), { delay: world.worldConfig.keyboardDelay })
}, -10)
When('{actor} type(s) the following in/for a/an/the {namedElement}:', async function (world:PlaywrightWorld, named:NamedElement, text) {
  await typeIn(world, await world.getNamed(named), text.toString())
}, -10)
When('{actor} press(es) {keys}', async function (world:PlaywrightWorld, keys:string) {
  await world.action(async () => {
    for (const key of keys.split(' ')) await world.fullPage.keyboard.press(key, { delay: world.worldConfig.keyboardDelay })
  })
}, -10)
When('{actor} press(es) {keys} in a/an/the {namedElement}', async function (world:PlaywrightWorld, keys:string, named:NamedElement) {
  const locator = await world.getNamed(named)
  await world.action(async () => {
    for (const key of keys.split(' ')) await locator.press(key, { delay: world.worldConfig.keyboardDelay })
  })
}, -10)

// ================
// Clipboard

When('{actor} copy/copies {string} to the clipboard', async function (world:PlaywrightWorld, text) {
  await (await world.clipboard()).write(text)
}, -10)
When('{actor} select(s) all', async function (world:PlaywrightWorld) {
  await world.fullPage.keyboard.press('ControlOrMeta+A')
}, -10)
When('{actor} select(s) all in a/an/the {namedElement}', async function (world:PlaywrightWorld, named:NamedElement) {
  await world.selectContents(await world.getNamed(named))
}, -10)
When('{actor} copy/copies the selection', async function (world:PlaywrightWorld) {
  await world.clipboard() // allow the copy to reach the clipboard
  await world.fullPage.keyboard.press('ControlOrMeta+C')
}, -10)
When('{actor} cut(s) the selection', async function (world:PlaywrightWorld) {
  await world.clipboard()
  await world.fullPage.keyboard.press('ControlOrMeta+X')
}, -10)
When('{actor} copy/copies the text in/from a/an/the {namedElement}', async function (world:PlaywrightWorld, named:NamedElement) {
  await world.clipboard()
  await world.selectContents(await world.getNamed(named))
  await world.fullPage.keyboard.press('ControlOrMeta+C')
}, -10)
When('{actor} paste(s) from the clipboard', async function (world:PlaywrightWorld) {
  await world.clipboard()
  await world.fullPage.keyboard.press('ControlOrMeta+V')
}, -10)
When('{actor} paste(s) the clipboard into a/an/the {namedElement}', async function (world:PlaywrightWorld, named:NamedElement) {
  await world.clipboard()
  await (await world.getNamed(named)).focus()
  await world.fullPage.keyboard.press('ControlOrMeta+V')
}, -10)

// ================
// Regions: looking at one part of the page

When('{actor} look(s) at a/an/the {namedElement}', async function (world:PlaywrightWorld, named:NamedElement) {
  world.setRegion(...await world.findRegion(named.name, named.word))
}, -10)
When('{actor} look(s) at the {ordinal} {namedElement}', async function (world:PlaywrightWorld, ordinal, named:NamedElement) {
  const locator = world.nth(await world.getNamed(named, { several: true }), ordinal)
  await locator.waitFor({ state: 'attached' })
  world.setRegion(locator, `the ${ordinal} "${named.name}" ${named.word}`)
}, -10)
When('{actor} look(s) at the full page', async function (world:PlaywrightWorld) {
  world.clearRegion()
}, -10)

// ================
// Waiting

When('{actor} wait(s) for a/an/the {namedElement} to be {elementProperty}', async function (world:PlaywrightWorld, named:NamedElement, property) {
  await world.expectProperty(named, property)
}, -10)
When('{actor} wait(s) for a/an/the {namedElement} to exist', async function (world:PlaywrightWorld, named:NamedElement) {
  await world.expect((await world.getNamed(named, { wait: 'try', includeHidden: true, several: true })).first()).toBeAttached()
}, -10)
When('{actor} wait(s) for a/an/the {namedElement} to not exist', async function (world:PlaywrightWorld, named:NamedElement) {
  await world.expect(await world.getNamed(named, { wait: false, includeHidden: true, several: true })).toHaveCount(0)
}, -10)
When('{actor} wait(s) for {string} to be visible/hidden', async function (world:PlaywrightWorld, text) {
  await world.expectText(world.page, text, !world.info.step?.endsWith('hidden'))
}, -10)
When('{actor} wait(s) for a request to {string}', async function (world:PlaywrightWorld, url) {
  await world.waitForRequest(url, { finished: true })
}, -10)
When('{actor} wait(s) for a {requestMethod} request to {string}', async function (world:PlaywrightWorld, method, url) {
  await world.waitForRequest(url, { method, finished: true })
}, -10)
When('{actor} wait(s) {int}ms', async function (world:PlaywrightWorld, ms) {
  await world.fullPage.waitForTimeout(ms)
}, -10)

// ================
// Browser dialogs

When('{actor} accept(s) the browser {browserDialog}', async function (world:PlaywrightWorld, kind) {
  await world.answerDialog(await world.waitForDialog(kind), true)
}, -10)
When('{actor} dismiss(es) the browser {browserDialog}', async function (world:PlaywrightWorld, kind) {
  await world.answerDialog(await world.waitForDialog(kind), false)
}, -10)
When('{actor} enter(s) {string} in the browser prompt', async function (world:PlaywrightWorld, text) {
  await world.answerDialog(await world.waitForDialog('prompt'), true, text)
}, -10)

// ================
// Browser tabs

When('{actor} open(s) a new browser tab', async function (world:PlaywrightWorld) {
  await world.switchToTab(await world.browserContext.newPage())
}, -10)
When('{actor} switch(es) to the {ordinal} browser tab', async function (world:PlaywrightWorld, ordinal) {
  const tab = await world.findTab((tabs) => ordinal === 'first' ? tabs[0] : ordinal === 'last' ? tabs.at(-1) : tabs[parseInt(ordinal) - 1])
  if (!tab) throw new Error(`There is no ${ordinal} browser tab.`)
  await world.switchToTab(tab)
}, -10)
When('{actor} switch(es) to the {string} browser tab', async function (world:PlaywrightWorld, title:string) {
  const tab = await world.findTab(async (tabs) => {
    for (const tab of tabs) if ((await tab.title()).toLowerCase().includes(title.toLowerCase())) return tab
  })
  if (!tab) throw new Error(`There is no "${title}" browser tab.`)
  await world.switchToTab(tab)
}, -10)
When('{actor} close(s) the browser tab', async function (world:PlaywrightWorld) {
  const tabs = world.tabs
  const index = tabs.indexOf(world.fullPage)
  if (tabs.length === 1) throw new Error(`The last browser tab can't be closed.`)
  await world.fullPage.close()
  await world.switchToTab(tabs[index === 0 ? 1 : index - 1])
}, -10)

// ================
// Video and audio

function mediaStep(verb:string, verbs:string, change:(el:any) => any) {
  When(`{actor} ${verbs} a/an/the {namedElement}`, async function (world:PlaywrightWorld, named:NamedElement) {
    const locator = await world.getNamed(named, { includeHidden: true })
    const tag = await locator.first().evaluate((el:any) => el.tagName)
    if (!['VIDEO', 'AUDIO'].includes(tag)) throw new Error('This only works on video and audio.')
    await locator.evaluate(change)
  }, -10)
}
mediaStep('play', 'play/plays', (el) => el.play())
mediaStep('pause', 'pause/pauses', (el) => el.pause())
mediaStep('mute', 'mute/mutes', (el) => { el.muted = true })
mediaStep('unmute', 'unmute/unmutes', (el) => { el.muted = false })

// ================
// Network conditions

// How things are, in every browser, including those opened later.
Given('the network is {networkStatus}', async function (world:PlaywrightWorld, status) {
  await world.forEveryIdentity((state) => world.setNetworkStatus(status, state))
}, -10)
// Documented exception: an Action with no named browser, which uses the current one.
When('the network becomes {networkStatus}', async function (world:PlaywrightWorld, status) {
  await world.setNetworkStatus(status)
}, -10)

// ================
// Scrolling and browser size

When('{actor} scroll(s) {direction}', async function (world:PlaywrightWorld, direction) {
  await world.scroll(world.page, direction)
}, -10)
When('{actor} scroll(s) {direction} {int} pixels', async function (world:PlaywrightWorld, direction, pixels) {
  await world.scroll(world.page, direction, pixels)
}, -10)
// How things are, in every browser, including those opened later.
Given('the browser size is {word}', async function (world:PlaywrightWorld, size:string) {
  await world.forEveryIdentity((state, name) => world.setViewportSize(size, name))
}, -10)
Given('the browser size is {int} x {int}', async function (world:PlaywrightWorld, width:number, height:number) {
  await world.forEveryIdentity((state) => state.page.setViewportSize({ width, height }))
}, -10)
When('{actor} resize(s) the browser to {word}', async function (world:PlaywrightWorld, size:string) {
  await world.setViewportSize(size)
}, -10)
When('{actor} resize(s) the browser to {int} x {int}', async function (world:PlaywrightWorld, width:number, height:number) {
  await world.fullPage.setViewportSize({ width, height })
}, -10)

// ================
// Screenshots

When('{actor} take(s) a screenshot', async function (world:PlaywrightWorld) {
  await world.screenshot()
}, -10)
When('{actor} take(s) a {string} screenshot', async function (world:PlaywrightWorld, name:string) {
  // A whole page, like the step that compares with it.
  await world.screenshot({ name, fullPage: true })
}, -10)
When('{actor} take(s) a screenshot of a/an/the {namedElement}', async function (world:PlaywrightWorld, named:NamedElement) {
  await world.screenshot({ locator: await world.getNamed(named) })
}, -10)
When('{actor} take(s) a {string} screenshot of a/an/the {namedElement}', async function (world:PlaywrightWorld, name:string, named:NamedElement) {
  await world.screenshot({ locator: await world.getNamed(named), name })
}, -10)
