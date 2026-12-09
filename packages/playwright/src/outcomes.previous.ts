import type { PlaywrightWorld } from "./PlaywrightWorld.js";
import './snapshotMatcher.js'
import { previous } from './previous.js'

/**
 * @deprecated The outcome steps from before 2.0, for moving a project to the new ones a little at a time.
 * Each warns with its replacement the first time it runs. See "Migrating to 2.0" in the README.
 * These will be removed in a later major version.
 */

previous('I should see {string}( on the page)', '"x" should be on the page', async function (world:PlaywrightWorld, text) {
  await world.expectText(world.page, text)
})
previous('I should not/NOT see {string}( on the page)', '"x" should not be on the page', async function (world:PlaywrightWorld, text) {
  await world.expectText(world.page, text, false)
})
previous('the text {string} should be visible( on the page)', '"x" should be on the page', async function (world:PlaywrightWorld, text) {
  await world.expectText(world.page, text)
})
previous('the text {string} should not/NOT be visible( on the page)', '"x" should not be on the page', async function (world:PlaywrightWorld, text) {
  await world.expectText(world.page, text, false)
})
previous('I should see {string} in the {string} {word}', '"x" should be in the "y" region', async function (world:PlaywrightWorld, text, regionIdentifier, regionRole) {
  await world.withRegion(...await world.findRegion(regionIdentifier, regionRole), () => world.expectText(world.page, text))
})
previous('I should not/NOT see {string} in the {string} {word}', '"x" should not be in the "y" region', async function (world:PlaywrightWorld, text, regionIdentifier, regionRole) {
  await world.withRegion(...await world.findRegion(regionIdentifier, regionRole), () => world.expectText(world.page, text, false))
})
previous('I should see a/an/the {string} {word} in the {string} {word}', 'the "x" link should be in the "y" article', async function (world:PlaywrightWorld, identifier, role, regionIdentifier, regionRole) {
  await world.withRegion(...await world.findRegion(regionIdentifier, regionRole), async () => {
    await world.expectElement(await world.getTarget(world.page, identifier, role, null, { wait: false }))
  })
})
previous('I should not/NOT see a/an/the {string} {word} in the {string} {word}', 'the "x" link should not be in the "y" article', async function (world:PlaywrightWorld, identifier, role, regionIdentifier, regionRole) {
  await world.withRegion(...await world.findRegion(regionIdentifier, regionRole), async () => {
    await world.expectElement(await world.getTarget(world.page, identifier, role, null, { wait: false }), false)
  })
})
previous('I should see a/an/the {string} (element )with (the )(text ){string}', '"x" should be in an "li" element', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expectElement(locator)
})
previous('I should not/NOT see a/an/the {string} (element )with (the )(text ){string}', '"x" should not be in an "li" element', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expectElement(locator, false)
})
previous('a/an/the {string} {word} should be visible/hidden/invisible', 'the "x" link should be hidden', async function (world:PlaywrightWorld, identifier, role) {
  let state = world.info.step?.match(/(\w+)$/)![0]
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expectElement(locator, true, state === 'visible')
})
previous('a/an/the {string} (element )with (the )(text ){string} should be visible/hidden/invisible', 'the "y" element should be visible, or "x" should be in a "y" element', async function (world:PlaywrightWorld, identifier, text) {
  let state = world.info.step?.match(/(\w+)$/)![0]
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expectElement(locator, true, state === 'visible')
})
previous('a/an/the {string} (element )with (the )(text ){string} should be disabled', 'the "y" element should be disabled, or "x" should be in a "y" element', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).toBeDisabled()
})
previous('a/an/the {string} (element )with (the )(text ){string} should be enabled', 'the "y" element should be enabled, or "x" should be in a "y" element', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).toBeEnabled()
})
previous('a/an/the {string} (element )with (the )(text ){string} should be checked', 'the "y" element should be checked, or "x" should be in a "y" element', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).toBeChecked()
})
previous('a/an/the {string} (element )with (the )(text ){string} should be unchecked', 'the "y" element should be unchecked, or "x" should be in a "y" element', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).not.toBeChecked()
})
previous('a/an/the {string} {word} should be focused/active', 'the "x" link should be focused', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expect(locator).toBeFocused()
})
previous('a/an/the {string} {word} should be unfocused/blurred', 'the "x" link should be unfocused', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expect(locator).not.toBeFocused()
})
previous('a/an/the {string} (element )with (the )(text ){string} should be focused/active', 'the "y" element should be focused, or "x" should be in a "y" element', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).toBeFocused()
})
previous('a/an/the {string} (element )with (the )(text ){string} should be unfocused/blurred', 'the "y" element should be unfocused, or "x" should be in a "y" element', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).not.toBeFocused()
})
previous('a/an/the {string} {word} should be in(side) (of )the viewport', 'the "x" link should be in the viewport', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expect(locator).toBeInViewport()
})
previous('a/an/the {string} {word} should be out(side) (of )the viewport', 'the "x" link should be out of the viewport', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expect(locator).not.toBeInViewport()
})
previous('a/an/the {string} (element )with (the )(text ){string} should be in(side) (of )the viewport', 'the "y" element should be in(side) (of )the viewport, or "x" should be in a "y" element', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).toBeInViewport()
})
previous('a/an/the {string} (element )with (the )(text ){string} should be out(side) (of )the viewport', 'the "y" element should be out(side) (of )the viewport, or "x" should be in a "y" element', async function (world:PlaywrightWorld, identifier, text) {
  let locator = await world.getTarget(world.page, identifier, 'element' as any, text, { wait: false })
  await world.expect(locator).not.toBeInViewport()
})
previous('a/an/the (value of ){string} should contain/include/be/equal {string}', 'the "x" input should be "y"', async function (world:PlaywrightWorld, identifier, expected) {
  let exact = world.info.step?.match(/ should (?:be|equal) ['"]/) ? true : false
  let locator = await world.getTarget(world.page, identifier, 'input', null, { wait: false })
  if (exact) await world.expect(locator).toHaveValue(expected)
  else {
    let actual = await locator.inputValue()
    await world.expect(actual).toContain(expected)
  }
})
previous('a/an/the (value of )(the ){string} {word} should contain/include/be/equal {string}', 'the "x" textbox should be "y"', async function (world:PlaywrightWorld, identifier, role, expected) {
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
})
previous('a/an/the (value of )(the ){string} should not/NOT contain/include/be/equal {string}', 'the "x" input should not be "y"', async function (world:PlaywrightWorld, identifier, expected) {
  let exact = world.info.step?.match(/ should (?:not|NOT) (?:be|equal) ['"]/) ? true : false
  let locator = await world.getTarget(world.page, identifier, 'input', null, { wait: false })
  if (exact) await world.expect(locator).not.toHaveValue(expected)
  else {
    let actual = await locator.inputValue()
    await world.expect(actual).not.toContain(expected)
  }
})
previous('a/an/the (value of )(the ){string} {word} should not/NOT contain/include/be/equal {string}', 'the "x" textbox should not be "y"', async function (world:PlaywrightWorld, identifier, role, expected) {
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
})
previous('the meta( )tag {string} should contain/include/be/equal {string}', 'the "x" metatag should be "y"', async function (world:PlaywrightWorld, name, expected) {
  let exact = world.info.step?.match(/ should (?:be|equal) ['"]/) ? true : false
  await world.expectMetatag(world.fullPage, name, expected, exact)
}, -19)
previous('the meta( )tag {string} should not/NOT contain/include/be/equal {string}', 'the "x" metatag should not be "y"', async function (world:PlaywrightWorld, name, expected) {
  let exact = world.info.step?.match(/ should (?:not|NOT) (?:be|equal) ['"]/) ? true : false
  await world.expectMetatag(world.fullPage, name, expected, exact, false)
}, -19)
previous('the {string} meta( )tag should contain/include/be/equal {string}', 'the "x" metatag should be "y"', async function (world:PlaywrightWorld, name, expected) {
  let exact = world.info.step?.match(/ should (?:be|equal) ['"]/) ? true : false
  await world.expectMetatag(world.fullPage, name, expected, exact)
}, -19)
previous('the {string} meta( )tag should not/NOT contain/include/be/equal {string}', 'the "x" metatag should not be "y"', async function (world:PlaywrightWorld, name, expected) {
  let exact = world.info.step?.match(/ should (?:not|NOT) (?:be|equal) ['"]/) ? true : false
  await world.expectMetatag(world.fullPage, name, expected, exact, false)
}, -19)
previous('(the )screenshot should match', 'the screenshot should match', async function (world:PlaywrightWorld) {
  await world.expectScreenshotMatch(world.page, world.screenshotPath, { fullPage:true })
})
previous('(the )screenshot {string} should match', 'the "x" screenshot should match', async function (world:PlaywrightWorld, name:string) {
  let explodedTags = world.info.explodedIdx ? `_(${world.info.tags.join(',')})` : ''
  await world.expectScreenshotMatch(world.page, `${world.screenshotDir}/${name}${explodedTags}.png`, { fullPage:true })
})
previous('(the )screenshot of the {string} {word} should match', 'the screenshot of the "x" link should match', async function (world:PlaywrightWorld, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  await world.expectScreenshotMatch(locator, world.screenshotPath)
})
previous('(the )screenshot {string} of the {string} {word} should match', 'the "x" screenshot of the "y" link should match', async function (world:PlaywrightWorld, name, identifier, role) {
  let locator = await world.getTarget(world.page, identifier, role, null, { wait: false })
  let explodedTags = world.info.explodedIdx ? `_(${world.info.tags.join(',')})` : ''
  await world.expectScreenshotMatch(locator, `${world.screenshotDir}/${name}${explodedTags}.png`)
})
previous('the user agent string should (not )contain {string}', 'the user agent should contain "x"', async function (world:PlaywrightWorld, expected) {
  let userAgent = await world.page.evaluate(() => navigator.userAgent)
  if (world.info.step?.match(/ should not contain /)) await world.expect(userAgent).not.toContain(expected)
  else await world.expect(userAgent).toContain(expected)
})
previous('a request to {string} should have returned (status ){int}', 'a request to "x" should have returned 200', async function (world:PlaywrightWorld, url, status) {
  await world.waitForRequest(url, { status })
})
previous('the url should contain/include/be/equal {string}', 'the url should contain "x"', async function (world:PlaywrightWorld, url) {
  let exact = world.info.step?.match(/ should (?:be|equal) ['"]/) ? true : false
  if (exact) await world.expect(world.page.url()).toBe(url)
  else await world.expect(world.page.url()).toContain(url)
})
