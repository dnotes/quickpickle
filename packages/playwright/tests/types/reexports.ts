// Type-level test: Playwright types must be importable from @quickpickle/playwright.
// Checked by `pnpm test:types` (tsc --noEmit).
import type { Browser, BrowserContext, BrowserType, LaunchOptions, BrowserContextOptions, Locator, Page } from '../../src/PlaywrightWorld'
import type { Page as PwPage, Locator as PwLocator } from 'playwright'

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false
const pageIsPlaywrightPage: Equal<Page, PwPage> = true
const locatorIsPlaywrightLocator: Equal<Locator, PwLocator> = true
export type _used = [Browser, BrowserContext, BrowserType, LaunchOptions, BrowserContextOptions, typeof pageIsPlaywrightPage, typeof locatorIsPlaywrightLocator]
