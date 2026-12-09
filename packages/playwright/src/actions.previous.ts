import { DataTable, defineParameterType } from "quickpickle";
import type { PlaywrightWorld } from "./PlaywrightWorld.js";
import './parameterTypes.js'
import { previous } from './previous.js'

/**
 * @deprecated The action steps from before 2.0, for moving a project to the new ones a little at a time.
 * Each warns with its replacement the first time it runs. See "Migrating to 2.0" in the README.
 * These will be removed in a later major version.
 */

/** What the old click steps accepted, which the {click} of the new ones doesn't. */
defineParameterType({
  name: 'previousClick',
  regexp: /double[- ]click|triple[- ]click|right[- ]click|middle[- ]click|click|press|tap|touch/,
  transformer: (s:string) => {
    if (s.startsWith('double')) return { clickCount: 2 }
    if (s.startsWith('triple')) return { clickCount: 3 }
    if (s.startsWith('right')) return { button: 'right' }
    if (s.startsWith('middle')) return { button: 'middle' }
    return {}
  },
  useForSnippets: false,
}, -20)

previous('I am on the home/front page', 'I go to the home page', async function (world:PlaywrightWorld) {
  await world.page.goto(world.baseUrl.toString())
})
previous('I am on {string}', 'I go to "/x"', async function (world:PlaywrightWorld, path) {
  let url = new URL(path, world.baseUrl)
  await world.page.goto(url.href)
})
previous(`I visit {string}`, 'I go to "/x"', async function (world:PlaywrightWorld, path) {
  let url = new URL(path, world.baseUrl)
  await world.page.goto(url.href)
})
previous(`I navigate/go to {string}`, 'I go to "/x"', async function (world:PlaywrightWorld, path) {
  let url = new URL(path, world.baseUrl)
  await world.page.goto(url.href)
})
previous('I load the file {string}', 'I load the "x" file', async (world:PlaywrightWorld, filepath) => {
  filepath = world.fullPath(filepath).replace(/^.*?\/+/, 'file:///');
  await world.page.goto(filepath)
})
previous('I go back/forward/forwards', 'I go back, or I go forward', async function (world:PlaywrightWorld) {
  let direction = world.info.step?.match(/(back|forwards?)$/)![0] as 'back'|'forwards'
  if (direction === 'back') await world.page.goBack()
  else await world.page.goForward()
})
previous('I {previousClick} (on ){string}', 'I click "x"', async function (world:PlaywrightWorld, options, identifier) {
  let locator = await world.getTextTarget(world.page, identifier)
  await locator.click(options)
})
previous('I {previousClick} (on )the {string} {word}', 'I click the "x" button', async function (world:PlaywrightWorld, options, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role)
  await locator.click(options)
})
previous('I focus/select/activate (on ){string}', 'I focus the "x" link', async function (world:PlaywrightWorld, identifier) {
  let locator = await world.getTextTarget(world.page, identifier)
  await locator.focus()
  await world.expect(locator).toBeFocused()
})
previous('I focus/select/activate (on )the {string} {word}', 'I focus the "x" link', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role)
  await locator.focus()
  await world.expect(locator).toBeFocused()
})
previous("for/in/on (the ){string} I type {string}", 'I type "x" in the "Name" input', async function (world:PlaywrightWorld, identifier, value) {
  let locator = await world.getTarget(world.page, identifier, 'input')
  await locator.pressSequentially(value, { delay:world.worldConfig.keyboardDelay })
})
previous("for/in/on (the ){string} {word} I type {string}", 'I type "x" in the "Name" textbox', async function (world:PlaywrightWorld, identifier, role, value) {
  let locator = await world.getTarget(world.page, identifier, role)
  await locator.pressSequentially(value, { delay:world.worldConfig.keyboardDelay })
})
previous('I type the following keys: {}', 'I press Tab Tab', async function (world:PlaywrightWorld, keys:string) {
  let keyPresses = keys.split(' ')
  for (let key of keyPresses) await world.page.keyboard.press(key, { delay:world.worldConfig.keyboardDelay })
})
previous('I {previousClick} the {string} {word} in the {string} {word}', 'I click the "x" button in the "y" region', async function (world:PlaywrightWorld, options, identifier, role, regionIdentifier, regionRole) {
  await world.withRegion(...await world.findRegion(regionIdentifier, regionRole), async () => {
    let locator = await world.getTarget(world.page, identifier, role)
    await locator.click(options)
  })
})
previous("for/in/on (the ){string} in the {string} {word} I enter/fill/select (in ){string}", 'I enter "x" in the "Name" input in the "y" region', async function (world:PlaywrightWorld, identifier, regionIdentifier, regionRole, value) {
  await world.withRegion(...await world.findRegion(regionIdentifier, regionRole), async () => {
    let locator = await world.getTarget(world.page, identifier, 'input')
    await world.setValue(locator, value)
  })
})
previous('I select all( the text)', 'I select all', async function (world:PlaywrightWorld) {
  await world.page.keyboard.press('ControlOrMeta+A')
})
previous('I select all( the text) in the {string} {word}', 'I select all in the "x" textbox', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role)
  await locator.focus()
  await locator.press('ControlOrMeta+A')
})
previous('I copy', 'I copy the selection', async function (world:PlaywrightWorld) {
  await world.clipboard() // allow the copy to reach the clipboard
  await world.page.keyboard.press('ControlOrMeta+C')
})
previous('I paste', 'I paste from the clipboard', async function (world:PlaywrightWorld) {
  await world.clipboard()
  await world.page.keyboard.press('ControlOrMeta+V')
})
previous("for/in/on (the ){string} I type the following keys: {}", 'I press Tab in the "Name" input', async function (world:PlaywrightWorld, identifier, keys) {
  let locator = await world.getTarget(world.page, identifier, 'input')
  for (let key of keys.split(' ')) await locator.press(key, { delay:world.worldConfig.keyboardDelay })
})
previous("for/in/on (the ){string} {word} I type the following keys: {}", 'I press Tab in the "Name" textbox', async function (world:PlaywrightWorld, identifier, role, keys) {
  let locator = await world.getTarget(world.page, identifier, role)
  for (let key of keys.split(' ')) await locator.press(key, { delay:world.worldConfig.keyboardDelay })
})
previous("for/in/on (the ){string} I enter/fill/select (in ){string}", 'I enter "x" in the "Name" input', async function (world:PlaywrightWorld, identifier, value) {
  let locator = await world.getTarget(world.page, identifier, 'input')
  await world.setValue(locator, value)
})
previous("for/in/on (the ){string} {word} I enter/fill/select (in ){string}", 'I enter "x" in the "Name" textbox', async function (world:PlaywrightWorld, identifier, role, value) {
  let locator = await world.getTarget(world.page, identifier, role)
  await world.setValue(locator, value)
})
previous("for/in/on (the ){string} I enter/fill/select (in )the following( text):", 'I enter the following in the "Name" input:', async function (world:PlaywrightWorld, identifier, value) {
  let locator = await world.getTarget(world.page, identifier, 'input')
  await world.setValue(locator, value.toString())
})
previous("for/in/on (the ){string} {word} I enter/fill/select (in )the following( text):", 'I enter the following in the "Name" textbox:', async function (world:PlaywrightWorld, identifier, role, value) {
  let locator = await world.getTarget(world.page, identifier, role)
  await world.setValue(locator, value.toString())
})
previous('I enter/fill (in )the following( fields):', 'I enter the following:, with a word in each row: | Name | input | Ada |', async function (world:PlaywrightWorld, table:DataTable) {
  let rows = table.raw()
  let hasRole = rows[0].length === 3
  for (let row of table.raw()) {
    let [identifier, role, value] = row
    if (!hasRole) {
      value = role
      role = 'input'
    }
    let locator = await world.getTarget(world.page, identifier, role as any)
    await world.setValue(locator, value)
  }
})
previous('I check (the ){string}( radio)( checkbox)( box)', 'I check the "x" input', async function (world:PlaywrightWorld, indentifier) {
  let locator = await world.getTarget(world.page, indentifier, 'input')
  await locator.check()
})
previous('I uncheck (the ){string}( checkbox)( box)', 'I uncheck the "x" input', async function (world:PlaywrightWorld, indentifier) {
  let locator = await world.getTarget(world.page, indentifier, 'input')
  await locator.uncheck()
})
previous('I wait for {string} to be attached/detatched/visible/hidden', 'I wait for "x" to be visible, or to be hidden', async function (world:PlaywrightWorld, text) {
  let state = world.info.step?.match(/(attached|detatched|visible|hidden)$/)![0] as 'attached'|'detached'|'visible'|'hidden'
  let locator = world.getTextLocator(world.page, text)
  await locator.waitFor({ state })
})
previous('I wait for a/an/the {string} {word} to be attached/detatched/visible/hidden', 'I wait for the "x" button to exist, to not exist, or to be visible or hidden', async function (world:PlaywrightWorld, identifier, role) {
  let state = world.info.step?.match(/(attached|detatched|visible|hidden)$/)![0] as 'attached'|'detached'|'visible'|'hidden'
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await locator.waitFor({ state })
})
previous('I wait for (the )request(s) to {string}( to finish)', 'I wait for a request to "x"', async function (world:PlaywrightWorld, url) {
  await world.waitForRequest(url, { finished: true })
})
previous('I wait (for ){int}ms', 'I wait 100ms', async function (world:PlaywrightWorld, num) {
  await world.page.waitForTimeout(num)
})
previous('I wait (for ){float} second(s)', 'I wait 1000ms', async function (world:PlaywrightWorld, num) {
  await world.page.waitForTimeout(num * 1000)
})
previous('I scroll down/up/left/right {int}(px)( pixels)', 'I scroll down 100 pixels', async function (world:PlaywrightWorld, num) {
  let direction = world.info.step?.match(/(down|up|left|right)(?= \d)/)![0] as 'down'|'up'|'left'|'right'
  await world.scroll(world.page, direction, num)
})
previous('(I )take (a )screenshot', 'I take a screenshot', async function (world:PlaywrightWorld) {
  await world.screenshot()
})
previous('(I )take (a )screenshot named {string}', 'I take a "x" screenshot', async function (world:PlaywrightWorld, name:string) {
  await world.screenshot({ name })
})
previous('(I )take (a )screenshot of the {string} {word}', 'I take a screenshot of the "x" link', async function (world:PlaywrightWorld, identifier:string, role:string) {
  let locator = await world.getTarget(world.page, identifier, role as any)
  await world.screenshot({ locator })
})
previous('(I )take (a )screenshot of the {string} {word} named {string}', 'I take a "x" screenshot of the "y" link', async function (world:PlaywrightWorld, identifier:string, role:string, name:string) {
  let locator = await world.getTarget(world.page, identifier, role as any)
  await world.screenshot({ locator, name })
})
previous('the browser size is (set to ){word}', 'the browser size is mobile', async function (world:PlaywrightWorld, browserSizeTag:string) {
  await world.setViewportSize(browserSizeTag)
})
previous('the browser size is (set to ){int} x {int}', 'the browser size is 800 x 600', async function (world:PlaywrightWorld, width:number, height:number) {
  await world.page.setViewportSize({ width, height })
})

// Identities and regions, which `{actor}` replaced.
previous('a/an {string}', 'a browser for Bob', async function (world:PlaywrightWorld, identity) {
  await world.newIdentity(identity)
})
previous('a user {string}', 'a browser for Bob', async function (world:PlaywrightWorld, identity) {
  await world.newIdentity(identity)
})
previous('a/an {string} user/role/browser/identity', 'a browser for Bob', async function (world:PlaywrightWorld, identity) {
  await world.newIdentity(identity)
})
previous('as a/an/the {string}', 'I am Bob', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
})
previous('as a/the user {string}', 'I am Bob', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
})
previous('as a/an/the {string} user/role/browser/identity', 'I am Bob', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
})
previous('I am {string}', 'I am Bob', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
})
previous('I am a/the (user ){string}', 'I am Bob', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
})
previous('I am a/an/the {string} user/role/browser/identity', 'I am Bob', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
})
previous('as {string}', 'I am Bob', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
})
previous(`I am using the browser of {string}`, 'world.setUsingBrowser() in a step of your own', async function (world:PlaywrightWorld, identity:string) {
  await world.setUsingBrowser(identity)
})
previous(`I am using {word}'s browser`, 'world.setUsingBrowser() in a step of your own', async function (world:PlaywrightWorld, identity:string) {
  await world.setUsingBrowser(identity)
})
previous(`I am using my (own )browser`, 'world.clearUsingBrowser() in a step of your own', async function (world:PlaywrightWorld) {
  world.clearUsingBrowser(world.identity)
})
previous(`a/the user {string} is using the browser of {string}`, 'world.setUsingBrowser() in a step of your own', async function (world:PlaywrightWorld, userIdentity:string, browserIdentity:string) {
  await world.setUsingBrowser(browserIdentity, userIdentity)
})
previous(`{word} is using {word}'s browser`, 'world.setUsingBrowser() in a step of your own', async function (world:PlaywrightWorld, userIdentity:string, browserIdentity:string) {
  await world.setUsingBrowser(browserIdentity, userIdentity)
})
previous('I am looking at a/an/the {namedElement}', 'I look at the "x" region', async function (world:PlaywrightWorld, named:any) {
  world.setRegion(...await world.findRegion(named.name, named.word))
})
previous('I am looking at the {ordinal} {namedElement}', 'I look at the 2nd "x" region', async function (world:PlaywrightWorld, ordinal, named:any) {
  const locator = world.nth(await world.getNamed(named, { several: true }), ordinal)
  await locator.waitFor({ state: 'attached' })
  world.setRegion(locator, `the ${ordinal} "${named.name}" ${named.word}`)
})
previous('I am looking at the full page', 'I look at the full page', async function (world:PlaywrightWorld) {
  world.clearRegion()
})
previous('the clipboard contains {string}', 'I copy "x" to the clipboard', async function (world:PlaywrightWorld, text) {
  await (await world.clipboard()).write(text)
})
