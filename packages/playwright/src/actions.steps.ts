import { DataTable, defineParameterType, withStepStyle } from "quickpickle";
import type { PlaywrightWorld } from "./PlaywrightWorld";

// Always called world-first, whatever the project's stepStyle
const { Given, When, Then } = withStepStyle('world')

// ================
// Navigation

Given('I am on the home/front page', async function (world:PlaywrightWorld) {
  await world.page.goto(world.baseUrl.toString())
}, -10)
Given('I am on {string}', async function (world:PlaywrightWorld, path) {
  let url = new URL(path, world.baseUrl)
  await world.page.goto(url.href)
}, -10)
When(`I visit {string}`, async function (world:PlaywrightWorld, path) {
  let url = new URL(path, world.baseUrl)
  await world.page.goto(url.href)
}, -10)
When(`I navigate/go to {string}`, async function (world:PlaywrightWorld, path) {
  let url = new URL(path, world.baseUrl)
  await world.page.goto(url.href)
}, -10)

When('I load the file {string}', async (world:PlaywrightWorld, filepath) => {
  filepath = world.fullPath(filepath).replace(/^.*?\/+/, 'file:///');
  await world.page.goto(filepath)
}, -10)

When('I go back/forward/forwards', async function (world:PlaywrightWorld) {
  let direction = world.info.step?.match(/(back|forwards?)$/)![0] as 'back'|'forwards'
  if (direction === 'back') await world.page.goBack()
  else await world.page.goForward()
}, -10)

// ================
// Identities

Given('a/an {string}', async function (world:PlaywrightWorld, identity) {
  await world.newIdentity(identity)
}, -10)
Given('a user {string}', async function (world:PlaywrightWorld, identity) {
  await world.newIdentity(identity)
}, -10)
Given('a/an {string} user/role/browser/identity', async function (world:PlaywrightWorld, identity) {
  await world.newIdentity(identity)
}, -10)

Then('as a/an/the {string}', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
}, -10)
Then('as a/the user {string}', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
}, -10)
Then('as a/an/the {string} user/role/browser/identity', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
}, -10)

Given('I am {string}', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
}, -10)
Given('I am a/the (user ){string}', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
}, -10)
Given('I am a/an/the {string} user/role/browser/identity', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
}, -10)
Then('as {string}', async function (world:PlaywrightWorld, identity) {
  await world.setIdentity(identity)
}, -10)

When(`I am using the browser of {string}`, async function (world:PlaywrightWorld, identity:string) {
  await world.setUsingBrowser(identity)
}, -10)
When(`I am using {word}'s browser`, async function (world:PlaywrightWorld, identity:string) {
  await world.setUsingBrowser(identity)
}, -10)
When(`I am using my (own )browser`, async function (world:PlaywrightWorld) {
  world.clearUsingBrowser(world.identity)
}, -10)
When(`a/the user {string} is using the browser of {string}`, async function (world:PlaywrightWorld, userIdentity:string, browserIdentity:string) {
  await world.setUsingBrowser(browserIdentity, userIdentity)
}, -10)
When(`{word} is using {word}'s browser`, async function (world:PlaywrightWorld, userIdentity:string, browserIdentity:string) {
  await world.setUsingBrowser(browserIdentity, userIdentity)
}, -10)

// ================
// Interaction

/**
 * The {click} parameter: "click" (or "press", "tap", "touch"), "double-click", "triple-click",
 * "right-click" or "middle-click", as options for Playwright's `locator.click()`.
 * Registered at a negative priority, so a project can override it.
 */
defineParameterType({
  name: 'click',
  regexp: /double[- ]click|triple[- ]click|right[- ]click|middle[- ]click|click|press|tap|touch/,
  transformer: (s:string) => {
    if (s.startsWith('double')) return { clickCount: 2 }
    if (s.startsWith('triple')) return { clickCount: 3 }
    if (s.startsWith('right')) return { button: 'right' }
    if (s.startsWith('middle')) return { button: 'middle' }
    return {}
  },
  useForSnippets: false,
}, -10)

When('I {click} (on ){string}', async function (world:PlaywrightWorld, options, identifier) {
  let locator = await world.getTextTarget(world.page, identifier)
  await locator.click(options)
}, -10)
When('I {click} (on )the {string} {word}', async function (world:PlaywrightWorld, options, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role)
  await locator.click(options)
}, -10)

When('I focus/select/activate (on ){string}', async function (world:PlaywrightWorld, identifier) {
  let locator = await world.getTextTarget(world.page, identifier)
  await locator.focus()
  await world.expect(locator).toBeFocused()
}, -10)
When('I focus/select/activate (on )the {string} {word}', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role)
  await locator.focus()
  await world.expect(locator).toBeFocused()
}, -10)

// ================
// Typing

When("for/in/on (the ){string} I type {string}", async function (world:PlaywrightWorld, identifier, value) {
  let locator = await world.getTarget(world.page, identifier, 'input')
  await locator.pressSequentially(value, { delay:world.worldConfig.keyboardDelay })
}, -10)
When("for/in/on (the ){string} {word} I type {string}", async function (world:PlaywrightWorld, identifier, role, value) {
  let locator = await world.getTarget(world.page, identifier, role)
  await locator.pressSequentially(value, { delay:world.worldConfig.keyboardDelay })
}, -10)

When('I type the following keys: {}', async function (world:PlaywrightWorld, keys:string) {
  let keyPresses = keys.split(' ')
  for (let key of keyPresses) await world.page.keyboard.press(key, { delay:world.worldConfig.keyboardDelay })
}, -10)
// ================
// Regions: looking at one part of the page

Given('I am looking at the {string} {word}', async function (world:PlaywrightWorld, identifier, role) {
  world.setRegion(...await world.findRegion(identifier, role))
}, -10)
Given('I am looking at the full page', async function (world:PlaywrightWorld) {
  world.clearRegion()
}, -10)
When('I {click} the {string} {word} in the {string} {word}', async function (world:PlaywrightWorld, options, identifier, role, regionIdentifier, regionRole) {
  await world.withRegion(...await world.findRegion(regionIdentifier, regionRole), async () => {
    let locator = await world.getTarget(world.page, identifier, role)
    await locator.click(options)
  })
}, -10)
When("for/in/on (the ){string} in the {string} {word} I enter/fill/select (in ){string}", async function (world:PlaywrightWorld, identifier, regionIdentifier, regionRole, value) {
  await world.withRegion(...await world.findRegion(regionIdentifier, regionRole), async () => {
    let locator = await world.getTarget(world.page, identifier, 'input')
    await world.setValue(locator, value)
  })
}, -10)

// ================
// Copy and paste

When('I select all( the text)', async function (world:PlaywrightWorld) {
  await world.page.keyboard.press('ControlOrMeta+A')
}, -10)
When('I select all( the text) in the {string} {word}', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role)
  await locator.focus()
  await locator.press('ControlOrMeta+A')
}, -10)
When('I copy', async function (world:PlaywrightWorld) {
  await world.clipboard() // allow the copy to reach the clipboard
  await world.page.keyboard.press('ControlOrMeta+C')
}, -10)
When('I paste', async function (world:PlaywrightWorld) {
  await world.clipboard()
  await world.page.keyboard.press('ControlOrMeta+V')
}, -10)
Given('the clipboard contains {string}', async function (world:PlaywrightWorld, text) {
  await (await world.clipboard()).write(text)
}, -10)

When("for/in/on (the ){string} I type the following keys: {}", async function (world:PlaywrightWorld, identifier, keys) {
  let locator = await world.getTarget(world.page, identifier, 'input')
  for (let key of keys.split(' ')) await locator.press(key, { delay:world.worldConfig.keyboardDelay })
}, -10)
When("for/in/on (the ){string} {word} I type the following keys: {}", async function (world:PlaywrightWorld, identifier, role, keys) {
  let locator = await world.getTarget(world.page, identifier, role)
  for (let key of keys.split(' ')) await locator.press(key, { delay:world.worldConfig.keyboardDelay })
}, -10)

// ================
// Forms

When("for/in/on (the ){string} I enter/fill/select (in ){string}", async function (world:PlaywrightWorld, identifier, value) {
  let locator = await world.getTarget(world.page, identifier, 'input')
  await world.setValue(locator, value)
}, -10)
When("for/in/on (the ){string} {word} I enter/fill/select (in ){string}", async function (world:PlaywrightWorld, identifier, role, value) {
  let locator = await world.getTarget(world.page, identifier, role)
  await world.setValue(locator, value)
}, -10)
When("for/in/on (the ){string} I enter/fill/select (in )the following( text):", async function (world:PlaywrightWorld, identifier, value) {
  let locator = await world.getTarget(world.page, identifier, 'input')
  await world.setValue(locator, value.toString())
}, -10)
When("for/in/on (the ){string} {word} I enter/fill/select (in )the following( text):", async function (world:PlaywrightWorld, identifier, role, value) {
  let locator = await world.getTarget(world.page, identifier, role)
  await world.setValue(locator, value.toString())
}, -10)
When('I enter/fill (in )the following( fields):', async function (world:PlaywrightWorld, table:DataTable) {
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
}, -10)

When('I check (the ){string}( radio)( checkbox)( box)', async function (world:PlaywrightWorld, indentifier) {
  let locator = await world.getTarget(world.page, indentifier, 'input')
  await world.setValue(locator, 'on')
}, -10)
When('I uncheck (the ){string}( checkbox)( box)', async function (world:PlaywrightWorld, indentifier) {
  let locator = await world.getTarget(world.page, indentifier, 'input')
  await world.setValue(locator, 'off')
}, -10)

// ================
// Waiting

When('I wait for {string} to be attached/detatched/visible/hidden', async function (world:PlaywrightWorld, text) {
  let state = world.info.step?.match(/(attached|detatched|visible|hidden)$/)![0] as 'attached'|'detached'|'visible'|'hidden'
  let locator = world.getTextLocator(world.page, text)
  await locator.waitFor({ state })
}, -10)
When('I wait for a/an/the {string} {word} to be attached/detatched/visible/hidden', async function (world:PlaywrightWorld, identifier, role) {
  let state = world.info.step?.match(/(attached|detatched|visible|hidden)$/)![0] as 'attached'|'detached'|'visible'|'hidden'
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await locator.waitFor({ state })
}, -10)

When('I wait for (the )request(s) to {string}( to finish)', async function (world:PlaywrightWorld, url) {
  await world.waitForRequest(url, { finished: true })
}, -10)
When('I wait (for ){int}ms', async function (world:PlaywrightWorld, num) {
  await world.page.waitForTimeout(num)
}, -10)
When('I wait (for ){float} second(s)', async function (world:PlaywrightWorld, num) {
  await world.page.waitForTimeout(num * 1000)
}, -10)

// ================
// Scrolling

When('I scroll down/up/left/right', async function (world:PlaywrightWorld) {
  let direction = world.info.step?.match(/(down|up|left|right)$/)![0] as 'down'|'up'|'left'|'right'
  await world.scroll(world.page, direction)
}, -10)
When('I scroll down/up/left/right {int}(px)( pixels)', async function (world:PlaywrightWorld, num) {
  let direction = world.info.step?.match(/(down|up|left|right)(?= \d)/)![0] as 'down'|'up'|'left'|'right'
  await world.scroll(world.page, direction, num)
}, -10)

// ================
// Screenshots

Then('(I )take (a )screenshot', async function (world:PlaywrightWorld) {
  await world.screenshot()
}, -10)
Then('(I )take (a )screenshot named {string}', async function (world:PlaywrightWorld, name:string) {
  await world.screenshot({ name })
}, -10)
Then('(I )take (a )screenshot of the {string} {word}', async function (world:PlaywrightWorld, identifier:string, role:string) {
  let locator = await world.getTarget(world.page, identifier, role as any)
  await world.screenshot({ locator })
}, -10)
Then('(I )take (a )screenshot of the {string} {word} named {string}', async function (world:PlaywrightWorld, identifier:string, role:string, name:string) {
  let locator = await world.getTarget(world.page, identifier, role as any)
  await world.screenshot({ locator, name })
}, -10)

// ================
// Browser size
Given('the browser size is (set to ){word}', async function (world:PlaywrightWorld, browserSizeTag:string) {
  await world.setViewportSize(browserSizeTag)
}, -10)
Given('the browser size is (set to ){int} x {int}', async function (world:PlaywrightWorld, width:number, height:number) {
  await world.page.setViewportSize({ width, height })
}, -10)
