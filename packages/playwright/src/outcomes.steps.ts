import { withStepStyle } from "quickpickle";
import { promises as fs } from 'node:fs';
import type { Locator } from 'playwright';
import { isElementWord, type NamedElement, type PlaywrightWorld } from "./PlaywrightWorld";
import './parameterTypes'
import './snapshotMatcher'
import { AxeBuilder } from '@axe-core/playwright'

// Always called world-first, whatever the project's stepStyle
const { Then } = withStepStyle('world')

/** How long to look for something before saying it's there, and not at all before saying it isn't. */
const waitFor = (should:boolean) => should ? 'try' as const : false

async function expectExists(world:PlaywrightWorld, locator:Locator, should:boolean) {
  if (should) await world.expect(locator.first()).toBeAttached()
  else await world.expect(locator).toHaveCount(0)
}

// ================
// Elements and text on the page
//
// "I should see" is an exact duplicate of "should be on the page", kept because it's so familiar.
// Neither promises a person could see it: it can be faded out, off-screen or covered.

Then('{string} {should} be on the page', async function (world:PlaywrightWorld, text, should) {
  await world.expectText(world.page, text, should)
}, -10)
// The two Outcomes that name a browser, which don't change which one is current.
Then('{browser} {should} see {string}', async function (world:PlaywrightWorld, name, should, text) {
  await world.withIdentity(name, () => world.expectText(world.page, text, should))
}, -10)
const onThePage = async function (world:PlaywrightWorld, named:NamedElement, should:boolean) {
  await world.expectElement(await world.getNamed(named, { wait: waitFor(should), includeHidden: true, several: true }), should)
}
Then('a/an/the {namedElement} {should} be on the page', onThePage, -10)
Then('{browser} {should} see a/an/the {namedElement}', async function (world:PlaywrightWorld, name, should, named:NamedElement) {
  await world.withIdentity(name, () => onThePage(world, named, should))
}, -10)
Then('{string} {should} be in/on a/an/the {namedElement}', async function (world:PlaywrightWorld, text, should, region:NamedElement) {
  await world.withRegion(...await world.findRegion(region.name, region.word), () => world.expectText(world.page, text, should))
}, -10)
Then('a/an/the {namedElement} {should} be in/on a/an/the {namedElement}', async function (world:PlaywrightWorld, named:NamedElement, should, region:NamedElement) {
  await world.withRegion(...await world.findRegion(region.name, region.word), async () => {
    await world.expectElement(await world.getNamed(named, { wait: waitFor(should), includeHidden: true, several: true }), should)
  })
}, -10)
Then('a/an/the {namedElement} {should} exist', async function (world:PlaywrightWorld, named:NamedElement, should) {
  await expectExists(world, await world.getNamed(named, { wait: waitFor(should), includeHidden: true, several: true }), should)
}, -10)
Then('a/an/the hidden {namedElement} {should} exist', async function (world:PlaywrightWorld, named:NamedElement, should) {
  await world.expectElement(await world.getNamed(named, { wait: waitFor(should), includeHidden: true, several: true }), should, false)
}, -10)
Then('a/an/the {namedElement} {should} be {elementProperty}', async function (world:PlaywrightWorld, named:NamedElement, should, property) {
  await world.expectProperty(named, property, should)
}, -10)
Then('a/an/the {namedElement} {should} {compareText} {string}', async function (world:PlaywrightWorld, named:NamedElement, should, how, expected) {
  const locator = await world.getNamed(named, { wait: 'try' })
  await world.expect(locator.first()).toBeAttached()
  await world.expectComparison(() => world.readText(locator), how, expected, should, `the "${named.name}" ${named.word}`)
}, -10)

// ================
// Count and position

/** "3 "Save" buttons": the word is plural here, unless it already ends in s, like "status". */
function singular(word:string) {
  return [word, word.replace(/es$/, '')].find(isElementWord) ?? word.replace(/s$/, '')
}

Then('{int} {namedElement} {should} exist', async function (world:PlaywrightWorld, count, named:NamedElement, should) {
  const locator = await world.getNamed({ ...named, word: singular(named.word) }, { wait: 'try', includeHidden: true, several: true })
  if (should) await world.expect(locator).toHaveCount(count)
  else await world.expect(locator).not.toHaveCount(count)
}, -10)
Then('the {ordinal} {namedElement} {should} exist', async function (world:PlaywrightWorld, ordinal, named:NamedElement, should) {
  const locator = world.nth(await world.getNamed(named, { wait: 'try', includeHidden: true, several: true }), ordinal)
  if (should) await world.expect(locator).toBeAttached()
  else await world.expect(locator).toHaveCount(0)
}, -10)
Then('the {ordinal} {namedElement} {should} be {elementProperty}', async function (world:PlaywrightWorld, ordinal, named:NamedElement, should, property) {
  await world.expectProperty(named, property, should, ordinal)
}, -10)
Then('the {ordinal} {namedElement} {should} {compareText} {string}', async function (world:PlaywrightWorld, ordinal, named:NamedElement, should, how, expected) {
  const locator = world.nth(await world.getNamed(named, { wait: 'try', several: true }), ordinal)
  await world.expectComparison(() => world.readText(locator), how, expected, should, `the ${ordinal} "${named.name}" ${named.word}`)
}, -10)

// ================
// Attributes and classes

Then('a/an/the {namedElement} {should} have the {string} attribute', async function (world:PlaywrightWorld, named:NamedElement, should, attribute) {
  const locator = await world.getNamed(named, { wait: 'try' })
  if (should) await world.expect(locator).toHaveAttribute(attribute)
  else await world.expect(locator).not.toHaveAttribute(attribute)
}, -10)
Then('the {string} attribute of a/an/the {namedElement} {should} {compareText} {string}', async function (world:PlaywrightWorld, attribute, named:NamedElement, should, how, expected) {
  const locator = await world.getNamed(named, { wait: 'try' })
  await world.expectComparison(() => locator.getAttribute(attribute), how, expected, should, `the "${attribute}" attribute of the "${named.name}" ${named.word}`)
}, -10)
Then('a/an/the {namedElement} {should} have the {string} class', async function (world:PlaywrightWorld, named:NamedElement, should, name) {
  const locator = await world.getNamed(named, { wait: 'try' })
  if (should) await world.expect(locator).toContainClass(name)
  else await world.expect(locator).not.toContainClass(name)
}, -10)

// ================
// Page and browser

Then('the {pageProperty} {should} {compareText} {string}', async function (world:PlaywrightWorld, property, should, how, expected) {
  // A url starting with "/" means the same as it does in `I go to "/x"`, so it's compared from the path.
  const fromPath = expected.startsWith('/') && (how === 'be' || how === 'start with')
  const url = () => {
    const { pathname, search, hash } = new URL(world.fullPage.url())
    return fromPath ? pathname + search + hash : world.fullPage.url()
  }
  await world.expectComparison(() => property === 'url' ? url() : world.fullPage.title(), how, expected, should, `the ${property}`)
}, -10)
Then('the {browserProperty} {should} {compareText} {string}', async function (world:PlaywrightWorld, property, should, how, expected) {
  const get = () => property === 'browser' ? world.browser.browserType().name() : world.fullPage.evaluate(() => navigator.userAgent)
  await world.expectComparison(get, how, expected, should, `the ${property}`)
}, -10)
// This outranks the step for comparing any {namedElement}, which also matches it.
Then('the {string} metatag {should} {compareText} {string}', async function (world:PlaywrightWorld, name, should, how, expected) {
  const quoted = JSON.stringify(name)
  const locator = world.fullPage.locator(`meta[name=${quoted}],meta[property=${quoted}]`)
  await world.expect(locator).toHaveCount(1)
  await world.expectComparison(() => locator.getAttribute('content'), how, expected, should, `the "${name}" metatag`)
}, -9)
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

// ================
// Clipboard

Then('the clipboard {should} {compareText} {string}', async function (world:PlaywrightWorld, should, how, expected) {
  const clipboard = await world.clipboard()
  await world.expectComparison(() => clipboard.read(), how, expected, should, 'the clipboard')
}, -10)

// ================
// Network requests

const expectRequest = async (world:PlaywrightWorld, url:string, should:boolean, options:{ method?:string, status?:number }) => {
  if (should) await world.waitForRequest(url, options)
  else await world.expectNoRequest(url, options)
}
Then('a request to {string} {should} have been made', async function (world:PlaywrightWorld, url, should) {
  await expectRequest(world, url, should, {})
}, -10)
Then('a {requestMethod} request to {string} {should} have been made', async function (world:PlaywrightWorld, method, url, should) {
  await expectRequest(world, url, should, { method })
}, -10)
Then('a request to {string} {should} have returned {int}', async function (world:PlaywrightWorld, url, should, status) {
  await expectRequest(world, url, should, { status })
}, -10)
Then('a {requestMethod} request to {string} {should} have returned {int}', async function (world:PlaywrightWorld, method, url, should, status) {
  await expectRequest(world, url, should, { method, status })
}, -10)

// ================
// Browser dialogs

Then('the browser {browserDialog} {should} be open', async function (world:PlaywrightWorld, kind, should) {
  const open = await world.waitForDialog(kind).catch(() => undefined)
  if (should && !open) throw new Error(`The browser ${kind} is not open.`)
  if (!should && open) throw new Error(`The browser ${kind} is open ("${open.message()}").`)
}, -10)
Then('the browser {browserDialog} {should} {compareText} {string}', async function (world:PlaywrightWorld, kind, should, how, expected) {
  const message = (await world.waitForDialog(kind)).message()
  await world.expectComparison(() => message, how, expected, should, `the browser ${kind}`)
}, -10)

// ================
// Browser tabs

Then('{int} browser tab(s) {should} be open', async function (world:PlaywrightWorld, count, should) {
  const tabs = world.expect.poll(() => world.tabs.length)
  if (should) await tabs.toBe(count)
  else await tabs.not.toBe(count)
}, -10)

// ================
// Downloads

Then('the {string} file {should} have been downloaded', async function (world:PlaywrightWorld, name, should) {
  if (should) await world.waitForDownload(name)
  else await world.expectNoDownload(name)
}, -10)
Then('the downloaded {string} file {should} {compareText} {string}', async function (world:PlaywrightWorld, name, should, how, expected) {
  const text = await fs.readFile(await (await world.waitForDownload(name)).path(), 'utf8')
  await world.expectComparison(() => text, how, expected, should, `the downloaded "${name}" file`)
}, -10)

// ================
// Visual regression testing

const screenshotPath = (world:PlaywrightWorld, name:string) => {
  const explodedTags = world.info.explodedIdx ? `_(${world.info.tags.join(',')})` : ''
  return `${world.screenshotDir}/${name}${explodedTags}.png`
}
Then('the {string} screenshot should match', async function (world:PlaywrightWorld, name:string) {
  await world.expectScreenshotMatch(world.page, screenshotPath(world, name), { fullPage:true })
}, -10)
Then('the {string} screenshot of a/an/the {namedElement} should match', async function (world:PlaywrightWorld, name:string, named:NamedElement) {
  await world.expectScreenshotMatch(await world.getNamed(named, { wait: false }), screenshotPath(world, name))
}, -10)
// These two aren't part of the web-spec grammar yet, because they can only be tested across two runs.
Then('the screenshot should match', async function (world:PlaywrightWorld) {
  await world.expectScreenshotMatch(world.page, world.screenshotPath, { fullPage:true })
}, -10)
Then('the screenshot of a/an/the {namedElement} should match', async function (world:PlaywrightWorld, named:NamedElement) {
  await world.expectScreenshotMatch(await world.getNamed(named, { wait: false }), world.screenshotPath)
}, -10)
