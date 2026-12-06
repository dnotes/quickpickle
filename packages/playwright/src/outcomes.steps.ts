import { withStepStyle } from "quickpickle";
import type { PlaywrightWorld } from "./PlaywrightWorld";
import type { Locator, Page } from '@playwright/test'
import './snapshotMatcher'
import { AxeBuilder } from '@axe-core/playwright'

// Always called world-first, whatever the project's stepStyle
const { Then } = withStepStyle('world')

// ================
// Text on page

Then('I should see {string}( on the page)', async function (world:PlaywrightWorld, text) {
  await world.expectText(world.page, text)
}, -10)
Then('I should not/NOT see {string}( on the page)', async function (world:PlaywrightWorld, text) {
  await world.expectText(world.page, text, false)
}, -10)
Then('the text {string} should be visible( on the page)', async function (world:PlaywrightWorld, text) {
  await world.expectText(world.page, text)
}, -10)
Then('the text {string} should not/NOT be visible( on the page)', async function (world:PlaywrightWorld, text) {
  await world.expectText(world.page, text, false)
}, -10)

// ================
// Inside a region of the page

Then('I should see {string} in the {string} {word}', async function (world:PlaywrightWorld, text, regionIdentifier, regionRole) {
  await world.withRegion(...await world.findRegion(regionIdentifier, regionRole), () => world.expectText(world.page, text))
}, -10)
Then('I should not/NOT see {string} in the {string} {word}', async function (world:PlaywrightWorld, text, regionIdentifier, regionRole) {
  await world.withRegion(...await world.findRegion(regionIdentifier, regionRole), () => world.expectText(world.page, text, false))
}, -10)
Then('I should see a/an/the {string} {word} in the {string} {word}', async function (world:PlaywrightWorld, identifier, role, regionIdentifier, regionRole) {
  await world.withRegion(...await world.findRegion(regionIdentifier, regionRole), async () => {
    await world.expectElement(await world.getTarget(world.page, identifier, role, null, { wait: false }))
  })
}, -10)
Then('I should not/NOT see a/an/the {string} {word} in the {string} {word}', async function (world:PlaywrightWorld, identifier, role, regionIdentifier, regionRole) {
  await world.withRegion(...await world.findRegion(regionIdentifier, regionRole), async () => {
    await world.expectElement(await world.getTarget(world.page, identifier, role, null, { wait: false }), false)
  })
}, -10)

// ================
// Elements on page
Then('I should see a/an/the {string} {word}', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expectElement(locator)
}, -10)
Then('I should not/NOT see a/an/the {string} {word}', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expectElement(locator, false)
}, -10)
Then('I should see a/an/the {string} (element )with (the )(text ){string}', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expectElement(locator)
}, -10)
Then('I should not/NOT see a/an/the {string} (element )with (the )(text ){string}', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expectElement(locator, false)
}, -10)

// ================
// Element state
Then('a/an/the {string} {word} should be visible/hidden/invisible', async function (world:PlaywrightWorld, identifier, role) {
  let state = world.info.step?.match(/(\w+)$/)![0]
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expectElement(locator, true, state === 'visible')
}, -10)
Then('a/an/the {string} (element )with (the )(text ){string} should be visible/hidden/invisible', async function (world:PlaywrightWorld, identifier, text) {
  let state = world.info.step?.match(/(\w+)$/)![0]
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expectElement(locator, true, state === 'visible')
}, -10)
Then('a/an/the {string} {word} should be attached/detatched', async function (world:PlaywrightWorld, identifier, role) {
  let state = world.info.step?.match(/(\w)$/)![0] as 'attached'|'detached'
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await locator.waitFor({ state })
}, -10)
Then('a/an/the {string} (element )with (the )(text ){string} should be attached/detatched', async function (world:PlaywrightWorld, identifier, text) {
  let state = world.info.step?.match(/(\w)$/)![0] as 'attached'|'detached'
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await locator.waitFor({ state })
}, -10)

// disabled / enabled
Then('a/an/the {string} {word} should be disabled', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expect(locator).toBeDisabled()
}, -10)
Then('a/an/the {string} {word} should be enabled', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expect(locator).toBeEnabled()
}, -10)
Then('a/an/the {string} (element )with (the )(text ){string} should be disabled', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).toBeDisabled()
}, -10)
Then('a/an/the {string} (element )with (the )(text ){string} should be enabled', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).toBeEnabled()
}, -10)

// checked / unchecked
Then('a/an/the {string} {word} should be checked', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expect(locator).toBeChecked()
}, -10)
Then('a/an/the {string} {word} should be unchecked', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expect(locator).not.toBeChecked()
}, -10)
Then('a/an/the {string} (element )with (the )(text ){string} should be checked', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).toBeChecked()
}, -10)
Then('a/an/the {string} (element )with (the )(text ){string} should be unchecked', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).not.toBeChecked()
}, -10)

// focused / unfocused
Then('a/an/the {string} {word} should be focused/active', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expect(locator).toBeFocused()
}, -10)
Then('a/an/the {string} {word} should be unfocused/blurred', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expect(locator).not.toBeFocused()
}, -10)
Then('a/an/the {string} (element )with (the )(text ){string} should be focused/active', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).toBeFocused()
}, -10)
Then('a/an/the {string} (element )with (the )(text ){string} should be unfocused/blurred', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).not.toBeFocused()
}, -10)

// in viewport / out of viewport
Then('a/an/the {string} {word} should be in(side) (of )the viewport', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expect(locator).toBeInViewport()
}, -10)
Then('a/an/the {string} {word} should be out(side) (of )the viewport', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expect(locator).not.toBeInViewport()
}, -10)
Then('a/an/the {string} (element )with (the )(text ){string} should be in(side) (of )the viewport', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).toBeInViewport()
}, -10)
Then('a/an/the {string} (element )with (the )(text ){string} should be out(side) (of )the viewport', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).not.toBeInViewport()
}, -10)


// Values
Then('a/an/the (value of ){string} should contain/include/be/equal {string}', async function (world:PlaywrightWorld, identifier, expected) {
  let exact = world.info.step?.match(/ should (?:be|equal) ['"]/) ? true : false
  let locator = await world.getTarget(world.page, identifier, 'input', null, { wait: false })
  if (exact) await world.expect(locator).toHaveValue(expected)
  else {
    let actual = await locator.inputValue()
    await world.expect(actual).toContain(expected)
  }
}, -10)
Then('a/an/the (value of )(the ){string} {word} should contain/include/be/equal {string}', async function (world:PlaywrightWorld, identifier, role, expected) {
  let exact = world.info.step?.match(/ should (?:be|equal) ['"]/) ? true : false
  if (role === 'metatag') await world.expectMetatag(world.fullPage, identifier, expected, exact)
  else {
    let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
    if (exact) await world.expect(locator).toHaveValue(expected)
    else {
      let actual = await locator.inputValue()
      await world.expect(actual).toContain(expected)
    }
  }
}, -10)

Then('a/an/the (value of )(the ){string} should not/NOT contain/include/be/equal {string}', async function (world:PlaywrightWorld, identifier, expected) {
  let exact = world.info.step?.match(/ should (?:not|NOT) (?:be|equal) ['"]/) ? true : false
  let locator = await world.getTarget(world.page, identifier, 'input', null, { wait: false })
  if (exact) await world.expect(locator).not.toHaveValue(expected)
  else {
    let actual = await locator.inputValue()
    await world.expect(actual).not.toContain(expected)
  }
}, -10)
Then('a/an/the (value of )(the ){string} {word} should not/NOT contain/include/be/equal {string}', async function (world:PlaywrightWorld, identifier, role, expected) {
  let exact = world.info.step?.match(/ should (?:not|NOT) (?:be|equal) ['"]/) ? true : false
  if (role === 'metatag') await world.expectMetatag(world.fullPage, identifier, expected, exact, false)
  else {
    let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
    if (exact) await world.expect(locator).not.toHaveValue(expected)
    else {
      let actual = await locator.inputValue()
      await world.expect(actual).not.toContain(expected)
    }
  }
}, -10)

// Metatags
Then('the meta( )tag {string} should contain/include/be/equal {string}', async function (world:PlaywrightWorld, name, expected) {
  let exact = world.info.step?.match(/ should (?:be|equal) ['"]/) ? true : false
  await world.expectMetatag(world.fullPage, name, expected, exact)
}, -9)
Then('the meta( )tag {string} should not/NOT contain/include/be/equal {string}', async function (world:PlaywrightWorld, name, expected) {
  let exact = world.info.step?.match(/ should (?:not|NOT) (?:be|equal) ['"]/) ? true : false
  await world.expectMetatag(world.fullPage, name, expected, exact, false)
}, -9)
Then('the {string} meta( )tag should contain/include/be/equal {string}', async function (world:PlaywrightWorld, name, expected) {
  let exact = world.info.step?.match(/ should (?:be|equal) ['"]/) ? true : false
  await world.expectMetatag(world.fullPage, name, expected, exact)
}, -9)
Then('the {string} meta( )tag should not/NOT contain/include/be/equal {string}', async function (world:PlaywrightWorld, name, expected) {
  let exact = world.info.step?.match(/ should (?:not|NOT) (?:be|equal) ['"]/) ? true : false
  await world.expectMetatag(world.fullPage, name, expected, exact, false)
}, -9)

// Visual regression testing
Then('(the )screenshot should match', async function (world:PlaywrightWorld) {
  await world.expectScreenshotMatch(world.page, world.screenshotPath, { fullPage:true })
}, -10)
Then('(the )screenshot {string} should match', async function (world:PlaywrightWorld, name:string) {
  let explodedTags = world.info.explodedIdx ? `_(${world.info.tags.join(',')})` : ''
  await world.expectScreenshotMatch(world.page, `${world.screenshotDir}/${name}${explodedTags}.png`, { fullPage:true })
}, -10)
Then('(the )screenshot of the {string} {word} should match', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expectScreenshotMatch(locator, world.screenshotPath)
}, -10)
Then('(the )screenshot {string} of the {string} {word} should match', async function (world:PlaywrightWorld, name, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  let explodedTags = world.info.explodedIdx ? `_(${world.info.tags.join(',')})` : ''
  await world.expectScreenshotMatch(locator, `${world.screenshotDir}/${name}${explodedTags}.png`)
}, -10)

// Browser context
/** @deprecated this checks the browser type, not the user agent; use "the browser should be" instead */
Then('the user agent should contain/be {string}', async function (world:PlaywrightWorld, ua) {
  console.warn(`Deprecated step: "${world.info.step}". It checks the browser type (chromium, firefox or webkit), not the user agent. Use 'the browser should be "${ua}"' instead, or 'the user agent string should contain {string}' to check navigator.userAgent.`)
  let exact = world.info.step?.match(/ should (?:be|equal) ['"]/) ? true : false
  if (exact) await world.expect(world.browser.browserType().name()).toBe(ua)
  else await world.expect(world.browser.browserType().name()).toContain(ua)
}, -10)
Then('the browser should be {string}', async function (world:PlaywrightWorld, browserName) {
  await world.expect(world.browser.browserType().name()).toBe(browserName)
}, -10)
Then('the user agent string should (not )contain {string}', async function (world:PlaywrightWorld, expected) {
  let userAgent = await world.page.evaluate(() => navigator.userAgent)
  if (world.info.step?.match(/ should not contain /)) await world.expect(userAgent).not.toContain(expected)
  else await world.expect(userAgent).toContain(expected)
}, -10)
Then('the clipboard should contain {string}', async function (world:PlaywrightWorld, expected) {
  let clipboard = await world.clipboard()
  await world.expect.poll(() => clipboard.read()).toContain(expected)
}, -10)
// Network requests
Then('a request to {string} should have been made', async function (world:PlaywrightWorld, url) {
  await world.waitForRequest(url)
}, -10)
Then('a GET/POST/PUT/PATCH/DELETE request to {string} should have been made', async function (world:PlaywrightWorld, url) {
  let method = world.info.step!.match(/ (GET|POST|PUT|PATCH|DELETE) request /)![1]
  await world.waitForRequest(url, { method })
}, -10)
Then('a request to {string} should have returned (status ){int}', async function (world:PlaywrightWorld, url, status) {
  await world.waitForRequest(url, { status })
}, -10)
Then('the url should contain/include/be/equal {string}', async function (world:PlaywrightWorld, url) {
  let exact = world.info.step?.match(/ should (?:be|equal) ['"]/) ? true : false
  if (exact) await world.expect(world.page.url()).toBe(url)
  else await world.expect(world.page.url()).toContain(url)
}, -10)

// Accessibility testing
Then('all accessibility tests should pass', async function (world:PlaywrightWorld) {
  let axeBuilder = new AxeBuilder({ page: world.fullPage })
  if (world.worldConfig.accessibilityExcludes) {
    let excludes = Array.isArray(world.worldConfig.accessibilityExcludes) ? world.worldConfig.accessibilityExcludes : [world.worldConfig.accessibilityExcludes]
    excludes.forEach(exclude => { 
      axeBuilder.exclude(exclude)
    })
  }
  let results = await axeBuilder.analyze()
  try {
    world.expect(results.violations).toHaveLength(0)
  }
  catch(e:any) {
    throw new Error(results.violations.map((v,i) => `### ${v.help}\n${v.nodes.map(n => {
      const contrastCheck = [...n.all, ...n.any].find(check => check.id === 'color-contrast' && check.data);
      if (contrastCheck) return `  - (${contrastCheck.data.contrastRatio} < ${contrastCheck.data.expectedContrastRatio.replace(/:1$/,'')}) ${n.html}`;
      else return `  - ${n.html}`;
    }).join('\n')}`).join('\n'));
  }
}, -10)
