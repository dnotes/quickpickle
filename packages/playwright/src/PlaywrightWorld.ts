import { chromium, firefox, Locator, webkit, request, type APIRequestContext, type Browser, type BrowserContext, type Dialog, type Download, type Page, type LaunchOptions, type BrowserContextOptions } from 'playwright';
import { normalizeTags, VisualWorld, VisualWorldInterface, ScreenshotComparisonOptions, AriaRoleExtended, isAriaRoleExtended } from 'quickpickle';
import { After, BeforeStep } from 'quickpickle';
import type { TestContext } from 'vitest';
import { cloneDeep, defaultsDeep, escapeRegExp } from 'lodash-es'
import { InfoConstructor, VisualDiffResult } from 'quickpickle/dist/world';
import { Buffer } from 'buffer';
import { promises as fs } from 'node:fs';

import { expect } from '@playwright/test';
import { ScreenshotSetting } from './snapshotMatcher.js';
import { expectProperty, propertyIncludesHidden } from './elementProperties.js';
import { withIdentities, withoutArticle } from 'quickpickle/identities';
import type { NamedElement } from './parameterTypes.js';

export { type NamedElement } from './parameterTypes.js';

const browsers = { chromium, firefox, webkit }

export type PlaywrightWorldConfigSetting = Partial<{
  /**
   * The host to connect to.
   * @default http://localhost
   */
  host: string,
  /**
   * The port to connect to.
   * @default undefined
   */
  port: number,
  /**
   * The directory in which to save screenshots.
   * @default "screenshots"
   */
  screenshotDir: string,
  /**
   * Options for the default screenshot comparisons.
   * @default undefined
   */
  screenshotOptions?: ScreenshotSetting,
  /**
   * Tags for scenarios to run without javascript.
   * @default ["@nojs","@noscript"]
   */
  nojsTags: string|string[],
  /**
   * Tags for scenarios to run with browser visible.
   * @default ["@browser","@show-browser","@showbrowser"]
   */
  showBrowserTags: string|string[] // tags for scenarios to run with browser visible (default: @browser, @show-browser, @showbrowser)
  /**
   * Tags for scenarios to be run with slow motion enabled.
   * @default ["@slowmo"]
   */
  slowMoTags: string|string[],
  /**
   * Tags for scenarios to run with dark mode enabled.
   * @default ["@dark"]
   */
  darkModeTags: string|string[],
  /**
   * Tags for scenarios to run with light mode enabled.
   * @default ["@light"]
   */
  lightModeTags: string|string[],
  /**
   * Whether to run the browser in headless mode.
   * @default true
   */
  headless: boolean,
  /**
   * Whether to run the browser with slow motion enabled.
   * @default false
   */
  slowMo: boolean|number // whether to run the browser with slow motion enabled (default false)
  /**
   * The number of milliseconds to slow down the browser by.
   * @default 500
   */
  slowMoMs: number,
  /**
   * The number of milliseconds between key presses.
   * @default 20
   */
  keyboardDelay: number,
  /**
   * The default browser to use.
   * @default "chromium"
   */
  defaultBrowser: 'chromium'|'firefox'|'webkit' // the default browser to use (default: chromium)
  /**
   * The default browser sizes to use, in the form "widthxheight".
   * @default {mobile:"480x640",tablet:"1024x768",desktop:"1920x1080",widescreen:"3440x1440"}
   */
  browserSizes: Record<string,string>,
  /**
   * The default browser size to use.
   * @default "mobile"
   */
  defaultBrowserSize: string,
  /**
   * @deprecated alias for defaultTimeout.
   */
  stepTimeout: number,
  /**
   * The default timeout in milliseconds for all methods that accept a timeout option.
   * This should always be lower than the QuickPickle stepTimeout, or After functions may fail to run.
   * @default 2000
   */
  defaultTimeout: number,
  /**
   * The default timeout in milliseconds for actions like click, fill, etc.
   * If 0 or not set, uses defaultTimeout.
   */
  actionTimeout: number,
  /**
   * The default timeout in milliseconds for navigation actions like goto, reload, etc.
   * If 0 or not set, uses defaultTimeout.
   * @default 4000
   */
  navigationTimeout: number,
  /**
   * Elements to exclude during accessibility tests.
   * @default []
   */
  accessibilityExcludes: string|string[]
  /**
   * Tags for scenarios that run without a browser, e.g. API tests using `world.request`.
   * @default ["@nobrowser"]
   */
  noBrowserTags: string|string[]
  /**
   * Options passed to Playwright's `browserType.launch()`, e.g. `executablePath`, `channel` or `args`.
   * Options for a single browser can be nested under its name, e.g. `{ chromium: { args: [...] } }`.
   * The @browser and @slowmo tags take precedence over `headless` and `slowMo` here.
   * @default {}
   */
  launchOptions: PlaywrightLaunchOptionsSetting
  /**
   * Options passed to Playwright's `browser.newContext()` for every identity, e.g. `permissions`, `locale`.
   * The @nojs tags take precedence over `javaScriptEnabled` here.
   * @default {}
   */
  contextOptions: BrowserContextOptions
  /**
   * The resource types to record in `world.network`, e.g. ["fetch", "xhr", "document"], or ["*"] for all.
   * @default ["fetch","xhr"]
   */
  networkResourceTypes: string[]
}>

export type PlaywrightLaunchOptionsSetting = LaunchOptions & Partial<Record<'chromium'|'firefox'|'webkit', LaunchOptions>>

export const defaultPlaywrightWorldConfig = {
  host: 'http://localhost',
  screenshotDir: 'screenshots',
  nojsTags: ['@nojs', '@noscript'],
  noBrowserTags: ['@nobrowser'],
  showBrowserTags: ['@browser','@show-browser','@showbrowser'],
  slowMoTags: ['@slowmo'],
  darkModeTags: ['@dark'],
  lightModeTags: ['@light'],
  headless: true,
  slowMo: false,
  slowMoMs: 100,
  keyboardDelay: 20,
  defaultBrowser: 'chromium',
  browserSizes: {
    mobile: '480x640',
    tablet: '1024x768',
    desktop: '1920x1080',
    widescreen: '3440x1440',
  },
  defaultBrowserSize: 'mobile',
  defaultTimeout: 2000,
  navigationTimeout: 4000,
  launchOptions: {} as PlaywrightLaunchOptionsSetting,
  networkResourceTypes: ['fetch', 'xhr'],
  contextOptions: {} as BrowserContextOptions,
}

export type PlaywrightWorldConfig = typeof defaultPlaywrightWorldConfig & {
  port?:number,
  browserSizes: Record<string,string>
  accessibilityExcludes: string|string[]
}

// Re-exported so step files can import Playwright types from this package,
// even when `playwright` is not a direct dependency (e.g. under pnpm).
export type { Browser, BrowserContext, BrowserType, LaunchOptions, BrowserContextOptions, Locator, Page } from 'playwright';

/** A request recorded in `world.network`. */
export type NetworkEntry = {
  method: string
  url: string
  resourceType: string
  status?: number
  finished: boolean
  failed: boolean
}

export type RequestOptions = { method?:string, status?:number, finished?:boolean }

/** The words that can describe an element, besides ARIA roles. */
export type ElementWord = AriaRoleExtended|'image'|'iframe'|'video'|'audio'|'blockquote'|'caption'|'code'|'deletion'|'emphasis'|'generic'|'insertion'|'mark'|'meter'|'paragraph'|'strong'|'subscript'|'superscript'|'time'

/** Words for elements with no ARIA role, and the ARIA 1.2 roles missing from the list quickpickle checks against. */
const OTHER_ELEMENT_WORDS = new Set([
  'image', 'iframe', 'video', 'audio',
  'blockquote', 'caption', 'code', 'deletion', 'emphasis', 'generic', 'insertion', 'mark', 'meter', 'paragraph', 'strong', 'subscript', 'superscript', 'time',
])

/** Whether a word can describe an element: an ARIA role, or one of the spec's words for other things. */
export function isElementWord(word:string): word is ElementWord {
  return isAriaRoleExtended(word) || OTHER_ELEMENT_WORDS.has(word)
}

/** Everything the word "input" means, so that a label lookup doesn't also find a nav, button, image or link. */
const FORM_CONTROLS = 'input,textarea,select,[contenteditable],[role=textbox],[role=searchbox],[role=spinbutton],[role=slider],[role=combobox],[role=listbox],[role=checkbox],[role=radio],[role=switch]'
/** How long to allow a dialog to open after whatever caused it. */
const DIALOG_WAIT_MS = 500
/** How long the number of tabs has to stay the same before believing it. */
const TABS_SETTLED_MS = 150
/** How long to allow for something that shouldn't happen to happen, before saying it didn't. */
const QUIET_MS = 200
/** How long `the network is slow` delays every request. */
const SLOW_NETWORK_MS = 600

const sleep = (ms:number) => new Promise(resolve => setTimeout(resolve, ms))

/** The most requests kept in each identity's network log. */
const NETWORK_LOG_LIMIT = 1000

/**
 * Whether a URL matches a pattern: a glob if it contains "*" ("**" matches anything,
 * "*" anything but "/"), otherwise a substring.
 */
export function urlMatches(url:string, pattern:string):boolean {
  if (!pattern.includes('*')) return url.includes(pattern)
  let regex = pattern.split('**').map(part => part.split('*').map(escapeRegExp).join('[^/]*')).join('.*')
  return new RegExp(`^${regex}$`).test(url)
}

/** A part of the page that an identity is "looking at"; see `world.setRegion()`. */
export type Region = {
  locator: Locator
  description: string
  /** The page, with its locator methods and screenshot scoped to the region. */
  page: Page
}

/** The Page methods that are scoped to the region when one is set. */
const SCOPED_PAGE_METHODS = new Set(['locator', 'getByRole', 'getByText', 'getByLabel', 'getByPlaceholder', 'getByAltText', 'getByTitle', 'getByTestId', 'screenshot'])

/**
 * Returns a Proxy for a Page whose locator methods (and screenshot) work inside the region.
 * Everything else (navigation, keyboard, mouse, evaluate, url, events…) is the real page's.
 */
function scopedPage(page:Page, region:Locator):Page {
  return new Proxy(page, {
    get(target, property) {
      if (SCOPED_PAGE_METHODS.has(property as string)) return (region as any)[property].bind(region)
      const value = Reflect.get(target, property, target)
      // Bind methods to the real page; but not `constructor`, which Playwright's
      // expect checks by name (binding would rename it "bound Page").
      return typeof value === 'function' && property !== 'constructor' ? value.bind(target) : value
    },
  })
}

export type BrowserMap = {
  context: BrowserContext
  page: Page
  network: NetworkEntry[]
  /** The files downloaded so far. */
  downloads: Download[]
  /** The browser's own dialog that is open and hasn't been answered, if any. */
  dialog?: Dialog
  /** Called when a dialog opens, for an action that's waiting on one. */
  onDialog?: () => void
  /** Whether a drag step is holding the mouse button down. */
  holding?: boolean
  /** Whether `setNetworkStatus` has turned the network off. */
  offline?: boolean
  /** The route set up by `setNetworkStatus`, if any. */
  networkRoute?: (route:any) => Promise<void>
  /** The region this identity is looking at, if any. */
  region?: Region
  /** When set, this identity uses that identity's owned browser (one hop). */
  usingBrowser?: string
}
export class PlaywrightWorld extends withIdentities(VisualWorld) implements VisualWorldInterface {
  _browser?: Browser
  _request?: APIRequestContext

  /** Every identity has a browser, except in scenarios tagged to have none. */
  declare identities: Map<string, BrowserMap>
  /** What `forEveryIdentity` runs for each browser opened later. */
  identitySetups: ((state:BrowserMap, name:string) => Promise<any>)[] = []

  constructor(context:TestContext, info:InfoConstructor) {
    super(context, info)
    this.setConfig(info.config.worldConfig)
    // Handle deprecated stepTimeout and timeout
    if (info.config.worldConfig.stepTimeout && !info.config.worldConfig.defaultTimeout) {
      info.config.worldConfig.defaultTimeout = info.config.worldConfig.stepTimeout
    }
  }

  async init() {
    await super.init()
    if (this.noBrowser) {
      this._request = await request.newContext({ baseURL: this.baseUrl.toString() })
      return
    }
    await this.startBrowser()
    await this.newIdentity('default')
    await this.setViewportSize()
  }

  /**
   * Playwright's `expect`, configured with the world's `defaultTimeout`.
   * Use this in step definitions instead of importing `expect`, so that assertions
   * wait for the configured time instead of Playwright's 5-second default.
   */
  get expect() {
    return expect.configure({ timeout: this.worldConfig.defaultTimeout })
  }

  /**
   * Whether this scenario runs without a browser (see `noBrowserTags`).
   */
  get noBrowser():boolean {
    return this.tagsMatch(this.worldConfig.noBrowserTags) ? true : false
  }

  get browser():Browser {
    if (!this._browser) throw new Error(this.noBrowser
      ? `This scenario has no browser, because it is tagged ${this.worldConfig.noBrowserTags.join(' or ')}.`
      : `The browser has not been started.`)
    return this._browser
  }
  set browser(browser:Browser) {
    this._browser = browser
  }

  /**
   * Playwright's APIRequestContext, for making HTTP requests. In scenarios with a browser,
   * it shares cookies with the current identity's browser context.
   */
  get request():APIRequestContext {
    if (this._browser) return this.browserContext.request
    if (!this._request) throw new Error('The request context has not been created.')
    return this._request
  }

  usingBrowserFor(name:string):string {
    name = withoutArticle(name)
    let i = this.identities.get(name)
    if (!i) throw new Error(`There is no identity registered for "${name}".`)
    return i?.usingBrowser || name
  }

  /**
   * Point `name`'s effective browser at `targetName`'s owned browser.
   * Creates missing identities.
   */
  async setUsingBrowser(targetName:string, name?:string) {
    targetName = withoutArticle(targetName)
    name = withoutArticle(name ?? this.identity)
    if (name === targetName) {
      this.clearUsingBrowser(name)
    }
    if (!this.identities.has(targetName)) await this.newIdentity(targetName)
    if (!this.identities.has(name)) await this.newIdentity(name)
    this.identities.get(name)!.usingBrowser = targetName
  }

  /**
   * Stop borrowing; restore `name` to its owned browser.
   */
  clearUsingBrowser(name?:string) {
    const id = this.identities.get(withoutArticle(name ?? this.identity))
    if (!id) throw new Error(`There is no identity "${name}".`)
    delete id.usingBrowser
  }

  /**
   * Effective page for an identity: one hop to the target's owned page when
   * `usingBrowser` is set, otherwise that identity's owned page.
   */
  pageFor(name:string): Page {
    if (this.noBrowser) this.browser // throws a helpful error
    let page = this.identities.get(this.usingBrowserFor(name))?.page
    if (!page) throw new Error(this.missingIdentityMessage(this.usingBrowserFor(name)))
    return page
  }

  /**
   * Effective browser context for an identity (same one-hop resolution as pageFor).
   */
  contextFor(name:string): BrowserContext {
    let context = this.identities.get(this.usingBrowserFor(name))?.context
    if (!context) throw new Error(this.missingIdentityMessage(this.usingBrowserFor(name)))
    return context
  }

  get browserContext() {
    return this.contextFor(this.identity)
  }
  /**
   * The current identity's page. While a region is set (`I am looking at the "Billing" region`),
   * its locator methods (`getByRole`, `getByText`, `locator`, …) and `screenshot` are scoped to that region.
   */
  get page():Page {
    return this.region?.page ?? this.pageFor(this.identity)
  }
  /** The current identity's real page, never scoped to a region. */
  get fullPage():Page {
    return this.pageFor(this.identity)
  }
  /** The region the current identity is looking at, if any. */
  get region():Region|undefined {
    return this.identities.get(this.identity)?.region
  }
  /**
   * Scopes `world.page` to a region of the page, until `clearRegion()` is called.
   * Find the region with `world.page`, so that regions can be nested.
   */
  setRegion(locator:Locator, description:string) {
    const identity = this.identities.get(this.identity)
    if (!identity) throw new Error(`There is no identity "${this.identity}".`)
    const outer = identity.region
    identity.region = {
      locator,
      description: outer ? `${outer.description} > ${description}` : description,
      page: scopedPage(this.fullPage, locator),
    }
  }
  /**
   * Finds a region by name and role (inside the current region, if any) and returns
   * the arguments for `setRegion` / `withRegion`.
   * @example await world.withRegion(...await world.findRegion('Billing', 'region'), async () => { ... })
   */
  async findRegion(identifier:string, role:string):Promise<[Locator, string]> {
    const target = await this.getTarget(this.page, identifier, role)
    // An iframe's contents are in another document.
    return [role === 'iframe' ? target.contentFrame().locator('body') : target, `the "${identifier}" ${role}`]
  }
  /** Stops scoping `world.page` to a region. */
  clearRegion() {
    const identity = this.identities.get(this.identity)
    if (identity) delete identity.region
  }
  /** Runs `fn` with `world.page` scoped to a region, then restores the previous scope. */
  async withRegion<T>(locator:Locator, description:string, fn:() => Promise<T>):Promise<T> {
    const identity = this.identities.get(this.identity)
    const previous = identity?.region
    this.setRegion(locator, description)
    try { return await fn() }
    finally { if (identity) identity.region = previous }
  }
  missingIdentityMessage(name:string) {
    return `There is no browser for "${name}". It hasn't been set up in this scenario: use "a browser for ${name}".`
  }

  /** Makes an identity, with a browser unless the scenario has none. */
  async newIdentity(name:string) {
    name = withoutArticle(name)
    if (this.noBrowser) return super.newIdentity(name)
    let contextOptions = this.worldConfig.contextOptions ?? {}
    // Read first, in case this is the identity that's current
    const opener = this.identities.get(this._identity)?.page ?? this.identities.get('default')?.page
    let context = await this.browser.newContext({
      serviceWorkers: 'block',
      ...contextOptions,
      javaScriptEnabled: this.tagsMatch(this.worldConfig.nojsTags) ? false : (contextOptions.javaScriptEnabled ?? true),
    })
    // Set default timeouts on the context
    context.setDefaultTimeout(this.worldConfig.actionTimeout || this.worldConfig.defaultTimeout)
    context.setDefaultNavigationTimeout(this.worldConfig.navigationTimeout || this.worldConfig.defaultTimeout)
    
    let page = await context.newPage()
    if (this.tagsMatch(this.worldConfig.darkModeTags)) {
      await page.emulateMedia({ colorScheme: 'dark' });
    }

    // Whatever the identity already holds, e.g. from a project's init(), is kept
    const state:BrowserMap = Object.assign(this.identities.get(name) ?? {}, { context, page, network: [], downloads: [] })
    const watch = (p:Page) => {
      this.recordNetwork(p, state.network)
      p.on('download', (download) => { state.downloads.push(download) })
      // With a listener, a dialog stays open until a step answers it, instead of being dismissed.
      p.on('dialog', (dialog) => { state.dialog = dialog; state.onDialog?.() })
    }
    watch(page)
    context.on('page', watch)

    this.identities.set(name, state)
    await this.setViewportSize(undefined, name)
    for (const setup of this.identitySetups) await setup(state, name)
    // A new browser opens where the current one is, unless the network is off, when it can't load anything.
    if (opener && !state.offline) await page.goto(opener.url())
  }

  /**
   * Runs something for every browser: each one now, and each one opened later. This is how a sentence
   * that says how things are, like `the network is offline`, applies to every browser.
   */
  async forEveryIdentity(setup:(state:BrowserMap, name:string) => Promise<any>) {
    this.identitySetups.push(setup)
    for (const [name, state] of this.identities) if (state.context) await setup(state, name)
  }

  /** The name of the browser a sentence starts with, if any: for `Bob clicks ...`, "Bob". */
  actorNamedIn(sentence:string):string|undefined {
    if (/^(?:a|an|the) user /.test(sentence)) return
    const bare = withoutArticle(sentence)
    return [...this.identities.keys()].find(name => bare.startsWith(`${name} `))
  }
  /**
   * Records the page's requests (of the configured `networkResourceTypes`) in a capped list.
   * Only cheap, synchronous properties are read, so this has no noticeable performance cost.
   */
  recordNetwork(page:Page, log:NetworkEntry[] = []):NetworkEntry[] {
    const entries = new Map<any, NetworkEntry>()
    const types = this.worldConfig.networkResourceTypes ?? ['fetch', 'xhr']
    page.on('request', (request) => {
      if (!types.includes('*') && !types.includes(request.resourceType())) return
      const entry:NetworkEntry = { method: request.method(), url: request.url(), resourceType: request.resourceType(), finished: false, failed: false }
      entries.set(request, entry)
      log.push(entry)
      if (log.length > NETWORK_LOG_LIMIT) entries.delete(log.shift())
    })
    page.on('response', (response) => {
      const entry = entries.get(response.request())
      if (entry) entry.status = response.status()
    })
    page.on('requestfinished', (request) => {
      const entry = entries.get(request)
      if (entry) entry.finished = true
    })
    page.on('requestfailed', (request) => {
      const entry = entries.get(request)
      if (entry) { entry.finished = true; entry.failed = true }
    })
    return log
  }

  /**
   * The requests recorded for the current identity's page.
   */
  get network():NetworkEntry[] {
    return this.identityState.network
  }

  /**
   * Waits (up to the default timeout) for a recorded request matching the URL pattern and options,
   * whether it happened before or after this was called.
   * @param urlPattern a glob ("**\/api/items*") or a substring of the URL
   */
  async waitForRequest(urlPattern:string, options:RequestOptions = {}):Promise<NetworkEntry> {
    const find = () => this.findRequest(urlPattern, options)
    const description = `${options.method ? options.method.toUpperCase() + ' ' : ''}request to "${urlPattern}"${options.status !== undefined ? ` with status ${options.status}` : ''}`
    try {
      await this.expect.poll(() => find() ? true : false).toBe(true)
    }
    catch(e) {
      const made = this.network.map(e => `${e.method} ${e.url} (${e.status ?? 'no response'})`).join(', ') || 'none'
      throw new Error(`Expected a ${description} within ${this.worldConfig.defaultTimeout}ms. Requests made: ${made}`)
    }
    return find()!
  }

  /** The first recorded request matching the URL pattern and options, if any. */
  findRequest(urlPattern:string, options:RequestOptions = {}):NetworkEntry|undefined {
    return this.network.find(e => urlMatches(e.url, urlPattern)
      && (!options.method || e.method === options.method.toUpperCase())
      && (options.status === undefined || e.status === options.status)
      && (!options.finished || e.finished))
  }

  /**
   * Fails if a request matching the URL pattern and options has been made, allowing a moment for
   * one that has just been started.
   */
  async expectNoRequest(urlPattern:string, options:RequestOptions = {}) {
    await this.fullPage.waitForTimeout(QUIET_MS)
    const made = this.findRequest(urlPattern, options)
    if (made) throw new Error(`Expected no request like ${made.method} ${made.url} (${made.status ?? 'no response'}), but one was made.`)
  }

  /** The browser the current identity is using, and what's recorded about it. */
  get identityState():BrowserMap {
    if (this.noBrowser) this.browser // throws a helpful error
    return this.identities.get(this.usingBrowserFor(this.identity))!
  }

  /**
   * Runs an action that might open one of the browser's own dialogs. While one is open the page is
   * frozen and the action can't finish, so this returns as soon as a dialog opens.
   * @param locator What the action is on, so that an error can say why it couldn't be done
   */
  async action<T>(fn:() => Promise<T>, locator?:Locator):Promise<void> {
    const state = this.identityState
    const done = fn()
    const dialog = new Promise<void>(resolve => { state.onDialog = resolve })
    done.catch(() => {}) // if a dialog opens first, nothing is left waiting for this
    try { await Promise.race([done, dialog]) }
    catch(e:any) {
      const reason = locator && /Timeout/.test(e?.message) ? await locator.evaluate((el:any) => {
        if (el.disabled || el.getAttribute('aria-disabled') === 'true') return 'disabled'
        if (el.readOnly || el.getAttribute('aria-readonly') === 'true') return 'read-only'
      }, undefined, { timeout: 200 }).catch(() => undefined) : undefined
      if (reason) throw playwrightError(`This can't be done, because it's ${reason}.`, e)
      throw e
    }
    finally { delete state.onDialog }
  }

  /** Waits briefly for a browser dialog of this kind ("dialog" means any), which can open just after what caused it. */
  async waitForDialog(kind:string = 'dialog'):Promise<Dialog> {
    const open = () => {
      const { dialog } = this.identityState
      return dialog && (kind === 'dialog' || dialog.type() === kind) ? dialog : undefined
    }
    for (let waited = 0; !open() && waited < DIALOG_WAIT_MS; waited += 20) await sleep(20)
    const dialog = open()
    if (!dialog) throw new Error(`No browser ${kind} is open.`)
    return dialog
  }

  /** Answers a dialog, leaving the page free to carry on. */
  async answerDialog(dialog:Dialog, accept:boolean, promptText?:string) {
    delete this.identityState.dialog
    await (accept ? dialog.accept(promptText) : dialog.dismiss())
  }

  /** The tabs in the order they were opened. */
  get tabs():Page[] {
    return this.browserContext.pages()
  }

  /**
   * Finds a tab, once the number of tabs has settled: a click can return before the browser has
   * registered the tab it opened.
   * @param find Returns the tab, given the tabs in the order they were opened
   */
  async findTab(find:(tabs:Page[]) => Page|undefined|Promise<Page|undefined>):Promise<Page|undefined> {
    let count = this.tabs.length
    for (let quiet = 0; quiet < TABS_SETTLED_MS; quiet += 10) {
      await sleep(10)
      if (this.tabs.length !== count) { count = this.tabs.length; quiet = 0 }
    }
    for (let waited = 0; waited < this.worldConfig.defaultTimeout; waited += 20) {
      const tab = await find(this.tabs)
      if (tab) return tab
      await sleep(20)
    }
  }

  /** Makes this tab the current identity's page. */
  async switchToTab(tab:Page) {
    this.clearRegion()
    this.identityState.page = tab
    await tab.bringToFront()
    await tab.waitForLoadState()
  }

  /** Sets the network to "online", "offline", or "slow", which delays every request. */
  async setNetworkStatus(status:'online'|'offline'|'slow', state:BrowserMap = this.identityState) {
    const context = state.context
    if (state.networkRoute) await context.unroute('**/*', state.networkRoute)
    delete state.networkRoute
    await context.setOffline(status === 'offline')
    state.offline = status === 'offline'
    // A route that's already set up answers requests in Chromium even while offline, so requests are blocked here
    // too. Routes run newest first, so this comes before any that were set up earlier.
    if (status === 'offline') state.networkRoute = (route) => route.abort('internetdisconnected')
    if (status === 'slow') state.networkRoute = async (route) => { await sleep(SLOW_NETWORK_MS); await route.fallback() }
    if (state.networkRoute) await context.route('**/*', state.networkRoute)
  }

  /** A download with this file name, waiting briefly for one that's just been started. */
  async waitForDownload(name:string):Promise<Download> {
    const find = () => this.identityState.downloads.find(d => d.suggestedFilename() === name)
    try { await this.expect.poll(() => !!find()).toBe(true) }
    catch(e) {
      const made = this.identityState.downloads.map(d => d.suggestedFilename()).join(', ') || 'none'
      throw new Error(`Expected "${name}" to be downloaded within ${this.worldConfig.defaultTimeout}ms. Downloaded: ${made}`)
    }
    return find()!
  }

  /** Fails if a file with this name has been downloaded, allowing a moment for one that has just been started. */
  async expectNoDownload(name:string) {
    await this.fullPage.waitForTimeout(QUIET_MS)
    if (this.identityState.downloads.some(d => d.suggestedFilename() === name)) throw new Error(`Expected "${name}" not to be downloaded, but it was.`)
  }

  get browserName() {
    return this.info.tags.find(t => t.match(
      /^@(?:chromium|firefox|webkit)$/
    ))?.replace(/^@/, '') as 'chromium'|'firefox'|'webkit' ?? this.worldConfig.defaultBrowser ?? 'chromium'
  }

  get browserSize() {
    let tag = this.tagsMatch(this.browserSizeTags)?.[0]?.replace(/^@/, '')
    let sizeStr = (tag
      ? this.worldConfig.browserSizes[tag.replace(/^@/,'')]
      : this.worldConfig.browserSizes[this.worldConfig.defaultBrowserSize]
    ) ?? '1920x1080'
    return getDimensions(sizeStr)
  }

  get browserSizeTags() {
    return Object.keys(this.worldConfig.browserSizes).map(k => `@${k}`)
  }

  setConfig(worldConfig:PlaywrightWorldConfigSetting) {
    let newConfig = defaultsDeep(worldConfig || {}, defaultPlaywrightWorldConfig)
    newConfig.nojsTags = normalizeTags(newConfig.nojsTags)
    newConfig.showBrowserTags = normalizeTags(newConfig.showBrowserTags)
    newConfig.slowMoTags = normalizeTags(newConfig.slowMoTags)
    newConfig.noBrowserTags = normalizeTags(newConfig.noBrowserTags)
    if (!['chromium','firefox','webkit'].includes(newConfig.defaultBrowser)) newConfig.defaultBrowser = 'chromium'
    if (typeof newConfig.slowMo === 'number') {
      newConfig.slowMoMs = newConfig.slowMo
      newConfig.slowMo = newConfig.slowMoMs > 0
    }
    // Migrate deprecated timeout properties to defaultTimeout
    if (newConfig.stepTimeout && !newConfig.defaultTimeout) {
      newConfig.defaultTimeout = newConfig.stepTimeout
    }
    this.info.config.worldConfig = newConfig
  }
  async setViewportSize(size?:string, identity?:string) {
    identity = withoutArticle(identity || this.identity)
    if (size) {
      size = size.replace(/^['"]/, '').replace(/['"]$/, '')
      if (this.worldConfig.browserSizes[size]) {
        await this.identities.get(identity)!.page.setViewportSize(getDimensions(this.worldConfig.browserSizes[size]))
      }
      else if (size.match(/^\d+x\d+$/)) {
        await this.identities.get(identity)!.page.setViewportSize(getDimensions(size))
      }
      else throw new Error(`Invalid browser size: ${size}
        (found: ${this.worldConfig.browserSizes[size]})
        (available: ${Object.keys(this.worldConfig.browserSizes).join(', ')})`)
    }
    else await this.identities.get(identity)!.page.setViewportSize(this.browserSize)
  }

  get launchOptions():LaunchOptions {
    let { chromium, firefox, webkit, ...options } = (this.worldConfig.launchOptions ?? {}) as PlaywrightLaunchOptionsSetting
    options = { ...options, ...({ chromium, firefox, webkit }[this.browserName] ?? {}) }
    return {
      ...options,
      headless: this.tagsMatch(this.worldConfig.showBrowserTags) ? false : (options.headless ?? this.worldConfig.headless),
      slowMo: (this.worldConfig.slowMo || this.tagsMatch(this.worldConfig.slowMoTags)) ? this.worldConfig.slowMoMs : (options.slowMo ?? 0),
    }
  }

  async startBrowser() {
    this.browser = await browsers[this.browserName].launch(this.launchOptions)
  }

  async reset(conf?:PlaywrightWorldConfigSetting) {
    if (this.noBrowser) {
      await this._request?.dispose()
      if (conf) await this.setConfig(conf)
      return this.init()
    }
    let url = this.page.url() || this.baseUrl.toString()
    for (const { context } of this.identities.values()) await context?.close()
    await this.browser.close()
    if (conf) await this.setConfig(conf)
    await this.startBrowser()
    this.identities = new Map()
    await this.newIdentity('default')
    this.identity = 'default'
    await this.page.goto(url)
  }

  async close() {
    await this._browser?.close()
    await this._request?.dispose()
  }

  get baseUrl() {
    if (this.worldConfig.port) return new URL(`${this.worldConfig.host}:${this.worldConfig.port}`)
    else return new URL(this.worldConfig.host)
  }

  get playwrightConfig() {
    console.warn('playwrightConfig is deprecated. Use worldConfig instead.')
    return this.worldConfig
  }

  /**
    * Gets a locator based on a certain logic
    * @example getLocator(page, 'Cancel', 'button') => the button whose accessible name or text contains "Cancel"
    * @example getLocator(page, 'Search', 'input') => the form control with that label or placeholder
    * @example getLocator(page, 'Logo', 'image') => the img role, because "img" is so unlike what people say
    * @example getLocator(page, 'Embed', 'iframe') => the iframe with that title or label; also "video" and "audio"
    * @example getLocator(page, 'ul.fourteen-points li', 'element', 'Open covenants of peace') => page.locator('ul.fourteen-points li').filter({ hasText: 'Open covenants of peace' })
    *
    * @param el The locator or page inside which to get a new locator
    * @param identifier The name, label, placeholder, or css selector, depending on role
    * @param role An ARIA role, "input", "image", "iframe", "video", "audio", or "element"
    * @param text Optional text to match inside the locator
    * @param includeHidden Whether to find elements that are hidden from the accessibility tree
    */
  getLocator(el:Locator|Page, identifier:string, role:ElementWord|string, text:string|null=null, { includeHidden = false }:{ includeHidden?:boolean } = {}) {
    const { partial } = this.locatorsFor(el, identifier, role, includeHidden)
    return text && role !== 'input' ? partial.filter({ hasText: text }) : partial
  }

  /**
   * The locators for an element that match its name partially and exactly. Every named element, and
   * every region, is found here (by `getLocator`, `getTarget`, `findRegion` and `getNamed`), so a
   * subclass can override it to give an app's own names to parts of its screen: check for them
   * first, and return `super.locatorsFor(...)` otherwise. The word need not be an ARIA role then.
   * Return the same locator as both `partial` and `exact` when there's nothing to match partially.
   *
   * @example
   * protected locatorsFor(el, identifier, word, includeHidden) {
   *   if (word === 'region' && identifier === 'Index') { const index = el.locator('nav.index'); return { partial: index, exact: index } }
   *   return super.locatorsFor(el, identifier, word, includeHidden)
   * }
   */
  protected locatorsFor(el:Locator|Page, identifier:string, word:ElementWord|string, includeHidden:boolean):{ partial:Locator, exact:Locator } {
    if (!isElementWord(word)) throw new Error(`Invalid ARIA role: ${word}`)
    const quoted = JSON.stringify(identifier)
    if (word === 'element') {
      const locator = el.locator(identifier)
      return { partial: locator, exact: locator }
    }
    if (word === 'input') {
      const controls = el.locator(FORM_CONTROLS)
      const by = (exact:boolean) => el.getByLabel(identifier, { exact }).or(el.getByPlaceholder(identifier, { exact })).or(el.locator(`[aria-placeholder=${quoted}]`)).and(controls)
      return { partial: by(false), exact: by(true) }
    }
    if (word === 'iframe' || word === 'video' || word === 'audio') {
      const by = (exact:boolean) => el.locator(word).and(el.locator(`[title${exact ? '' : '*'}=${quoted} i],[aria-label${exact ? '' : '*'}=${quoted} i]`))
      return { partial: by(false), exact: by(true) }
    }
    const role = (options:Record<string,any> = {}) => el.getByRole((word === 'image' ? 'img' : word) as any, { includeHidden, ...options })
    return {
      // Names also match visible text, because some roles can't be named by their content. Playwright doesn't name
      // <progress> or <meter> from their <label>, so labels are looked up as well.
      partial: role({ name: identifier }).or(role().filter({ hasText: identifier })).or(role().and(el.getByLabel(identifier))),
      exact: role({ name: identifier, exact: true }).or(role().filter({ hasText: new RegExp(`^\\s*${escapeRegExp(identifier)}\\s*$`, 'i') })),
    }
  }

  /** " in <region>" while a region is set, for error messages. */
  get inRegion():string {
    return this.region ? ` in ${this.region.description}` : ''
  }

  /**
    * Gets a locator like `getLocator`, but when several elements match partially and one matches
    * exactly (its whole accessible name, label, placeholder or text), the exact one wins:
    * `getTarget(page, 'Save', 'button')` is the "Save" button, even if there is a "Save draft" button.
    * Elements that only match partially are found exactly as `getLocator` finds them.
    *
    * @param wait For actions: first wait (up to the action timeout) until something matches, so that an exact
    *   match can win, and fail if nothing does. With 'try', it doesn't fail: use that for checking that something is
    *   there, so that the assertion's own message is the one reported. For checking that something isn't there, use
    *   `false`, so that passing doesn't take the whole timeout.
    * @param includeHidden Whether to find elements that are hidden from the accessibility tree
    */
  async getTarget(el:Locator|Page, identifier:string, role:ElementWord|string, text:string|null = null, { wait = true, includeHidden = false }:{ wait?:boolean|'try', includeHidden?:boolean } = {}):Promise<Locator> {
    let { partial, exact } = this.locatorsFor(el, identifier, role, includeHidden)
    if (role === 'element') {
      if (!text) return partial // a CSS selector has nothing to match exactly
      exact = el.locator(identifier).filter({ hasText: new RegExp(`^\\s*${escapeRegExp(text)}\\s*$`) })
    }
    if (text && role !== 'input') {
      partial = partial.filter({ hasText: text })
      if (role !== 'element') exact = exact.filter({ hasText: text })
    }
    if (wait) {
      const timeout = this.worldConfig.actionTimeout || this.worldConfig.defaultTimeout
      try {
        await exact.or(partial).first().waitFor({ state: 'attached', timeout })
      }
      catch(e) {
        // Nothing matched within the action timeout, so the action would fail too; failing
        // here (instead of letting the action wait again) keeps the step within its timeout.
        if (wait !== 'try') throw playwrightError(`Timeout ${timeout}ms exceeded waiting for ${partial}${this.inRegion}`, e)
      }
    }
    return (await exact.count()) > 0 ? exact : partial
  }

  /**
   * Gets a locator for a {namedElement}. See `getTarget`.
   * What happens when several match depends on what the step is for: see "Several elements" in the web-spec grammar.
   * Most steps are about one thing, so several matches are an error here.
   * @param several Allow several matches, for a step that asks whether there are any, or says which or how many
   */
  async getNamed(named:NamedElement, { several = false, ...options }:{ wait?:boolean|'try', includeHidden?:boolean, several?:boolean } = {}):Promise<Locator> {
    const locator = await this.getTarget(this.page, named.name, named.word, null, options)
    if (!several) {
      const count = await locator.count()
      if (count > 1) {
        const plural = /(?:x|s)$/.test(named.word) ? `${named.word}es` : `${named.word}s`
        throw new Error(`${count} "${named.name}" ${plural} match${this.inRegion}. Say which: the 2nd "${named.name}" ${named.word}, or look at one part of the page first.`)
      }
    }
    return locator
  }

  /** Fails if several elements match some text, for a step that's about one thing. */
  async expectOneWithText(locator:Locator, text:string) {
    const count = await locator.count()
    if (count > 1) throw new Error(`${count} elements match the text "${text}"${this.inRegion}. Say which: use its name and a word, like the 2nd "${text}" button, or look at one part of the page first.`)
  }

  /** Picks from a locator's matches by an {ordinal}: "first", "last", "2nd". */
  nth(locator:Locator, ordinal:string):Locator {
    if (ordinal === 'first') return locator.first()
    if (ordinal === 'last') return locator.last()
    return locator.nth(parseInt(ordinal) - 1)
  }

  /**
   * Expects a {namedElement} to have a property from the grammar's {elementProperty}, or not to.
   * @param ordinal Which of the matches to check, such as "2nd"
   */
  async expectProperty(named:NamedElement, property:string, should:boolean = true, ordinal?:string) {
    // Whether any is visible is a question about all of them, and a position already says which one.
    const several = !!ordinal || property === 'visible' || property === 'hidden'
    let locator = await this.getNamed(named, { wait: 'try', includeHidden: propertyIncludesHidden(property), several })
    if (ordinal) locator = this.nth(locator, ordinal)
    await expectProperty(this, locator, property, should)
  }

  /**
   * Expects a string to compare as the grammar's {compareText} says, retrying until it does.
   * @param get Gets the string
   * @param how "be", "contain", "start with", or "end with"
   * @param description What the string is, for the error message
   */
  async expectComparison(get:() => Promise<string|null>|string|null, how:string, expected:string, should:boolean = true, description:string = 'the text') {
    const compare = (actual:string) => how === 'be' ? actual === expected
      : how === 'contain' ? actual.includes(expected)
      : how === 'start with' ? actual.startsWith(expected)
      : actual.endsWith(expected)
    let actual:string|null = null
    try {
      await this.expect.poll(async () => {
        actual = await get()
        return actual !== null && compare(actual)
      }).toBe(should)
    }
    catch(e) {
      throw playwrightError(`Expected ${description} ${should ? '' : 'not '}to ${how} "${expected}", but it was ${JSON.stringify(actual)}${this.inRegion}.`, e)
    }
  }

  /**
   * What an element's text is for comparing: the value of a form control, and the text of anything else.
   * A select with several chosen gives all of them, separated by commas.
   */
  readText(locator:Locator):Promise<string> {
    return locator.evaluate((el:any) => {
      if (el.tagName === 'SELECT' && el.multiple) return [...el.selectedOptions].map((option:any) => option.value).join(',')
      return String(['INPUT', 'TEXTAREA', 'SELECT', 'PROGRESS', 'METER'].includes(el.tagName) ? el.value : el.getAttribute('aria-valuenow') ?? el.textContent).trim()
    })
  }

  /**
    * Gets a locator for elements by their text. All text lookups in the built-in steps go through here.
    * @param el The locator or page inside which to look
    * @param text The text to find
    * @param exact Whether the whole text must match exactly (case-sensitive); otherwise a case-insensitive partial match
    */
  getTextLocator(el:Locator|Page, text:string, exact:boolean = false):Locator {
    return el.getByText(text, { exact })
  }

  /**
    * Gets a locator for an element by its text, preferring an exact match.
    * First waits (up to the action timeout) for an element whose whole text is exactly `text`,
    * which is the same lookup as before; only if none appears does it fall back to a
    * case-insensitive partial match.
    * @example await getTextTarget(page, 'Save') // the "Save" button, even if "Save draft" exists
    * @example await getTextTarget(page, 'save changes') // falls back to "Save changes now"
    */
  async getTextTarget(el:Locator|Page, text:string):Promise<Locator> {
    const exact = this.getTextLocator(el, text, true)
    try {
      await exact.first().waitFor({ state: 'attached', timeout: this.worldConfig.actionTimeout || this.worldConfig.defaultTimeout })
      return exact
    }
    catch(e) {
      const partial = this.getTextLocator(el, text)
      if (await partial.count() > 0) return partial
      throw new Error(`No element with the text "${text}" was found (exact or partial match).`)
    }
  }

  /**
    * Allows the page to use the clipboard, and returns a function to read or write it.
    * Only Chromium supports clipboard permissions; other browsers fail with a clear error.
    */
  async clipboard():Promise<{ read:() => Promise<string>, write:(text:string) => Promise<void> }> {
    if (this.browserName !== 'chromium') throw new Error(`The clipboard steps are only supported in Chromium, not in ${this.browserName}.`)
    await this.browserContext.grantPermissions(['clipboard-read', 'clipboard-write'])
    return {
      read: () => this.page.evaluate(() => navigator.clipboard.readText()),
      write: (text:string) => this.page.evaluate((text) => navigator.clipboard.writeText(text), text),
    }
  }

  /**
    * Sets a value on a form element based on its type (select, checkbox/radio, or other input)
    * @example setValue(locator, "Option 1, Option 2") => Selects multiple options in a select element
    * @example setValue(locator, "true") => Checks a checkbox/radio button
    * @example setValue(locator, "false") => Unchecks a checkbox/radio button
    * @example setValue(locator, "banana") => Throws an error, for a checkbox/radio button
    * @example setValue(locator, "Some text") => Fills a text input with "Some text"
    *
    * @param locator The Playwright locator for the form element
    * @param value The value to set - can be string or other value type
    * @returns Promise<void>
    */
  async setValue(locator:Locator, value:string|any) {
    let { tag, type, role } = await locator.evaluate((el) => ({ tag:el.tagName.toLowerCase(), type:el.getAttribute('type')?.toLowerCase(), role:el.getAttribute('role')?.toLowerCase() }), undefined, { timeout: this.worldConfig.actionTimeout || this.worldConfig.defaultTimeout })
    if (!tag) throw new Error(`Could not find element with locator: ${locator.toString()}`)
    if (tag === 'select') {
      let values = value.split(/\s*(?<!\\),\s*/).map((v:string) => v.replace(/\\,/g, ','))
      await locator.selectOption(values)
    }
    else if (type === 'checkbox' || type === 'radio' || role === 'checkbox' || role === 'switch' || role === 'radio') {
      const word = value.toString().toLowerCase()
      if (['true','yes','on','checked','1'].includes(word)) await locator.check()
      else if (['false','no','off','unchecked','','null','undefined','0'].includes(word)) await locator.uncheck()
      else throw new Error(`"${value}" doesn't say whether to check this or not. Use "true" or "false", or the steps "I check" and "I uncheck".`)
    }
    else if (role === 'combobox') {
      await locator.click()
      await this.page.getByRole('option', { name: value }).first().click()
    }
    else if (role === 'listbox') {
      await locator.getByRole('option', { name: value }).click()
    }
    else if (role === 'radiogroup' || role === 'group' || tag === 'fieldset') {
      await locator.getByRole('radio', { name: value }).check()
    }
    else {
      await locator.fill(value)
    }
  }

  /** Selects everything inside an element, or in a field, without needing it to be focusable. */
  async selectContents(locator:Locator) {
    await locator.evaluate((el:any) => {
      if (el.select) {
        el.focus()
        el.select()
        return
      }
      const range = document.createRange()
      range.selectNodeContents(el)
      const selection = getSelection()!
      selection.removeAllRanges()
      selection.addRange(range)
    })
  }

  /**
    * Scrolls the mouse wheel in a specified direction by a given number of pixels
    * @example scroll("down", 100) => Scrolls down 100 pixels
    * @example scroll("up", 50) => Scrolls up 50 pixels
    * @example scroll("left", 200) => Scrolls left 200 pixels
    * @example scroll("right") => Scrolls right using default 100 pixels
    *
    * @param direction The direction to scroll: "up", "down", "left", or "right"
    * @param px The number of pixels to scroll (defaults to 100)
    * @returns Promise<void>
    */
  async scroll(locator:Locator|Page, direction:"up"|"down"|"left"|"right", px = 100) {
    let horiz = direction.includes('t')
    if (horiz) await this.page.mouse.wheel(direction === 'right' ? px : -px, 0)
    else await this.page.mouse.wheel(0, direction === 'down' ? px : -px)
  }

  /**
    * A helper function for parsing text on a page or in an element.
    * Can be used to check for the presence OR absence of visible OR hidden text.
    * Examples:
    * @example expectText(locator, 'text', true, true) // expect that a locator with the text is visible (and there may be hidden ones)
    * @example expectText(locator, 'text', false, true) // expect that NO locator with the text is visible (but there may be hidden ones)
    * @example expectText(locator, 'text', true, false) // expect that a HIDDEN locator with the text IS FOUND on the page (but there may be visible ones)
    * @example expectText(locator, 'text', false, false) // expect that NO hidden locator with the text is found on the page (but there may be visible ones)
    *
    * @param locator the locator to check
    * @param text the text to be found
    * @param toBePresent whether a locator with the text should be present
    * @param toBeVisible whether the locator with the text should be visible
    * @returns void
    */
  async expectText(locator:Locator|Page, text:string, toBePresent:boolean=true, toBeVisible:boolean=true) {
    try {
      await this.expectElement(this.getTextLocator(locator, text), toBePresent, toBeVisible)
    }
    catch(e:any) {
      throw playwrightError(`The${toBeVisible ? '' : ' hidden'} text "${text}" was unexpectedly ${toBePresent ? 'not present' : 'present'}${this.inRegion}.`, e?.cause ?? e)
    }
  }

  /**
    * A helper function for parsing elements on a page or in an element.
    * Can be used to check for the presence OR absence of visible OR hidden elements.
    * Examples:
    * @example expectElement(locator, true) // expect that an element is visible (and there may be hidden ones)
    * @example expectElement(locator, false) // expect that NO element is visible (but there may be hidden ones)
    * @example expectElement(locator, true, false) // expect that a HIDDEN element IS FOUND on the page (but there may be visible ones)
    * @example expectElement(locator, false, false) // expect that NO hidden element is found on the page (but there may be visible ones)
    *
    * @param locator the locator to check
    * @param toBePresent whether an element should be present
    * @param toBeVisible whether the element should be visible
    */
  async expectElement(locator:Locator|Page, toBePresent:boolean=true, toBeVisible:boolean=true) {
    let visibleText = toBeVisible ? 'true' : ''
    try {
      if (toBePresent) await this.expect(locator.locator(`visible=${visibleText}`).first()).toBeAttached()
      else await this.expect(locator.locator(`visible=${visibleText}`)).toHaveCount(0)
    }
    catch(e) {
      throw playwrightError(`The${toBeVisible ? '' : ' hidden'} element "${locator}" was unexpectedly ${toBePresent ? 'not present' : 'present'}${this.inRegion}.`, e)
    }
  }

  /**
    * A helper function for getting a metatag from a page, for the steps from before 2.0.
    * @deprecated Use `expectComparison`, which also has "start with" and "end with", and retries.
    * @example expectMetatag(page, 'title', 'Example') // expect that the page title CONTAINS "Example"
    * @example expectMetatag(page, 'title', 'Example', true) // expect that the page title EQUALS "Example"
    * @example expectMetatag(page, 'title', 'Example', true, false) // expect that the page title DOES NOT EQUAL "Example"
    * @example expectMetatag(page, 'title', 'Example', false, false) // expect that the page title DOES NOT CONTAIN "Example"
    *
    * @param page The playwright page to check
    * @param name The name of the metatag to check
    * @param expected The expected string to check
    * @param exact Whether the expected string should be an exact match
    * @param expectMatching Whether the expected string should match or NOT match
    */
  async expectMetatag(page:Page, name:string, expected:string, exact:boolean, expectMatching = true) {
    let actual:string|null

    if (name === 'title') actual = await page.title()
    else actual = await (await page.locator(`meta[name="${name}"]`)).getAttribute('content')

    let matches = exact ?  actual === expected : actual?.includes(expected)

    if (matches !== expectMatching) {
      let word = exact ? 'exactly match' : 'contain'
      let not = expectMatching ? '' : 'not '
      throw new Error(`Expected ${name} metatag ${not }to ${word} '${expected}' but got '${actual}'`)
    }
  }

  get screenshotOptions() {
    let opts = cloneDeep(defaultsDeep(this.worldConfig.screenshotOptions || {}, this.worldConfig.screenshotOpts || {}))
    if (opts.mask) opts.mask = opts.mask.map((m:string) => this.page.locator(m))
    return opts
  }

  async screenshot(opts?:{name?:string,locator?:any,fullPage?:boolean}):Promise<Buffer> {
    let explodedTags = this.info.explodedIdx ? `_(${this.info.tags.join(',')})` : ''
    let path = opts?.name ? this.fullPath(`${this.screenshotDir}/${opts.name}${explodedTags}.png`) : this.screenshotPath
    let locator = opts?.locator ?? this.page
    return await locator.screenshot({ path, ...(opts?.fullPage ? { fullPage: true } : {}), ...this.screenshotOptions })
  }

  async expectScreenshotMatch(locator:Locator|Page, screenshotNameOrPath:string, options?:Partial<ScreenshotComparisonOptions>):Promise<void> {
    const opts = defaultsDeep(options || {}, this.screenshotOptions)
    let path = this.getScreenshotPath(screenshotNameOrPath)

    // Get the expected image (or save a new one if none exists)
    let expected:Buffer
    try {
      expected = await fs.readFile(path)
    }
    catch(e:any) {
      await locator.screenshot({ path, ...opts })
      throw new Error(`Visual regression test: ${e.message}`)
    }

    // Get the actual image
    let actual:Buffer
    actual = await locator.screenshot({ ...opts })

    // Compare the images using the inherited screenshotDiff method
    let matchResult:VisualDiffResult
    try {
      matchResult = await this.screenshotDiff(actual, expected, opts)
    }
    catch(e) {
      await fs.writeFile(`${path}.actual.png`, actual)
      throw e
    }

    // Check if the screenshots match within tolerance
    const maxDiffPercentage = opts.maxDiffPercentage || 0
    const maxDiffPixels = opts.maxDiffPixels || 0

    if (matchResult.pct <= maxDiffPercentage || matchResult.pixels <= maxDiffPixels) {
      // Screenshots match, clean up any previous failure files
      try {
        await fs.unlink(`${path}.actual.png`)
      } catch(e){}
      try {
        await fs.unlink(`${path}.diff.png`)
      } catch(e){}
      return
    }

    // Screenshots don't match, save diff and actual files
    try {
      await fs.writeFile(`${path}.actual.png`, actual)
      await fs.writeFile(`${path}.diff.png`, matchResult.diff)
    } catch(e){}

    throw new Error([`Images were too different: ${path}`,
      `Diff percentage: ${matchResult.pct.toFixed(2)}% (max ${maxDiffPercentage}%)`,
      `Pixels: ${matchResult.pixels} (max ${maxDiffPixels})`,
      `Diff paths: ${path}.{actual,diff}.png`,
    ].join('\n'))
  }

}

/**
 * Creates a readable error that keeps the useful details of a Playwright error
 * (locator, expected/received, timeout) and the original error as `cause`.
 */
function playwrightError(message:string, original:any):Error {
  let details = String(original?.message ?? '')
    .replace(/\u001b\[[0-9;]*m/g, '') // strip ANSI colors
    .split('\n')
    .map(l => l.trimEnd())
  let callLog = details.findIndex(l => /^\s*Call log:/.test(l))
  if (callLog > -1) details = details.slice(0, callLog)
  details = details.filter(l => l.trim()).slice(0, 6)
  let err = new Error(details.length ? `${message}\n  ${details.join('\n  ')}` : message)
  ;(err as any).cause = original
  return err
}

function getDimensions(size:string) {
  let [width,height] = size.split('x').map(Number)
  return {width,height}
}

// Every other step would hang while a browser dialog is open, so they fail straight away instead.
BeforeStep(async (world:PlaywrightWorld) => {
  if (!world.identities.has(world.identity)) return
  // A step that names a browser is about that browser, and another browser's dialog doesn't stop it.
  const dialog = world.identities.get(world.actorNamedIn(world.info.step ?? '') ?? world.usingBrowserFor(world.identity))?.dialog
  if (dialog && !/\bbrowser (?:dialog|alert|confirm|prompt|beforeunload)\b/.test(world.info.step ?? '')) {
    throw new Error(`A browser ${dialog.type()} is open ("${dialog.message()}"). Accept or dismiss it first.`)
  }
})

After({
  f: async (world:PlaywrightWorld) => {
    const open = [...world.identities.values()].map(state => state.dialog).find(Boolean)
    for (const { context } of world.identities.values()) await context?.close()
    await world.close()
    // A dialog nobody expected shouldn't go unnoticed, unless the scenario has already failed.
    if (open && !world.info.errors.length) throw new Error(`A browser ${open.type()} was left open ("${open.message()}").`)
  },
  weight: 99,
})