# @quickpickle/playwright

@quickpickle/playwright is an extension for [QuickPickle] that integrates [Playwright]
for end-to-end testing of web applications in a full browser context.

## Features

* A custom world constructor with a configurable browser
* Pre-defined step definitions for common browser actions and assertions
* Support for easy visual regression testing
* Support for multiple browsers (Chromium, Firefox, WebKit)
* Configuration options for the browser and the test runner

## Installation

```bash
npm install --save-dev quickpickle @quickpickle/playwright
```

`playwright` and `@playwright/test` are peer dependencies. npm 7+ installs them automatically;
with pnpm, add them as direct devDependencies if you import from them yourself. Playwright's
common types are also re-exported, so step files can do:

```ts
import type { Page, Locator } from '@quickpickle/playwright'
```

## Usage

### Setup quickpickle with Vitest

First set up vitest to recognize your features and setup files. This is the example
from the [quickpickle] documentation:

```ts
// vite.config.ts
import { quickpickle } from 'quickpickle';

export default {
  plugins: [
    quickpickle() // <-- Add the quickpickle plugin
  ],
  test: {
    include : [
      'features/*.feature', // <-- Add Gherkin feature files into "test" configuration
      // (you'll probably want other test files too, for unit tests etc.)
    ],
    setupFiles: ['./tests/tests.steps.ts'] // <-- specify each setupfile here
  },
};
```

### Using the default PlaywrightWorld constructor

To use the default PlaywrightWorld constructor, import `@quickpickle/playwright/world`
in one of your setup files:

```ts
// tests/tests.steps.ts
import '@quickpickle/playwright/world'
```

### Using the provided step definitions

@quickpickle/playwright provides a wide range of step definitions for common actions and assertions
related to UI testing in a browser context. These step definitions are available in the following
files, which can also be imported in your setup files:

```ts
// tests/tests.steps.ts
import '@quickpickle/playwright/actions'
import '@quickpickle/playwright/outcomes'
```

Note that these step definitions are NOT STABLE, and this is the primary reason this package
has not achieved a full release. What we want is to define a set of step definitions that can
be used across all projects for UI testing, and we're probably not really close.

### Extending the PlaywrightWorld constructor

You can extend the PlaywrightWorld constructor to meet your own environmental requirements:

```ts
import { PlaywrightWorld, PlaywrightWorldConfig } from '@quickpickle/playwright';
import type { TestContext } from 'vitest';
import type { QuickPickleWorldInterface } from 'quickpickle';

export class CustomPlaywrightWorld extends PlaywrightWorld {
  customProperty: string;

  constructor(context: TestContext, info: QuickPickleWorldInterface['info'], worldConfig: Partial<PlaywrightWorldConfig> = {}) {
    super(context, info, worldConfig);
    this.customProperty = 'Custom value';
  }

  async init() {
    await super.init();
    // Add custom initialization logic here
    console.log('Custom world initialized');
  }

  customMethod() {
    console.log(`Custom method called with ${this.customProperty}`);
  }
}

// Don't forget to set the world constructor
import { setWorldConstructor } from 'quickpickle';
setWorldConstructor(CustomPlaywrightWorld);
```

### Configuring the PlaywrightWorld constructor

The PlaywrightWorld constructor can be configured by passing an object to the quickpickle
Vite plugin builder, or by passing a quickpickle configuration object to the "test" object.
Both of these are demonstrated in the file below, but only one is needed:

```ts
// vite.config.ts
import { quickpickle } from 'quickpickle';

export default {
  plugins: [
    quickpickle({ // <-- add the quickpickle plugin

      // General quickpickle configuration
      explodeTags: [
        ['nojs','js'],
        ['dark','light'],
        ['chromium','firefox','webkit'],
        ['mobile','tablet','desktop','widescreen'],
      ],

      // PlaywrightWorld configuration
      worldConfig: {
        port: 5173, // sets the port
        slowMo: 50, // turns on "slowMo" for 50ms
      }

    })
  ],
  test: {
    include : [
      'features/*.feature',
    ],
    setupFiles: ['./tests/tests.steps.ts'],
    quickpickle: {

      // General quickpickle configuration
      explodeTags: [
        ['nojs','js'],
        ['dark','light'],
        ['chromium','firefox','webkit'],
        ['mobile','tablet','desktop','widescreen'],
      ],

      // PlaywrightWorld configuration
      worldConfig: {
        port: 5173, // sets the port
        slowMo: 50, // turns on "slowMo" for 50ms
      }

    }
  },
```

The full list of options, with defaults, is here:

```ts
export type PlaywrightWorldConfigSetting = Partial<{
  host: string, // default host, including protocol (default: http://localhost)
  port: number, // port to which the browser should connect (default: undefined)
  screenshotDir: string, // directory in which to save screenshots (default: "screenshots")
  screenshotOptions: ScreenshotSetting // options for the screenshots, for clipping and masking, etc.
  nojsTags: string|string[] // tags for scenarios to run without javascript (default: @nojs, @noscript)
  defaultTimeout: number // timeout in ms for actions and assertions (default: 1000)
  actionTimeout: number // timeout in ms for actions like click and fill; unset or 0 uses defaultTimeout (default: unset)
  navigationTimeout: number // timeout in ms for navigation; 0 uses defaultTimeout (default: 3000)
  noBrowserTags: string|string[] // tags for scenarios to run without a browser, e.g. API tests (default: @nobrowser)
  showBrowserTags: string|string[] // tags for scenarios to run with browser visible (default: @browser, @show-browser, @showbrowser)
  slowMoTags: string|string[] // tags for scenarios to be run with slow motion enabled (default: @slowmo)
  darkModeTags: string|string[] // tags for scenarios to run in dark mode (default: @dark)
  lightModeTags: string|string[] // tags for scenarios to run in light mode (default: @light)
  headless: boolean // whether to run the browser in headless mode (default true)
  slowMo: boolean|number // whether to run the browser with slow motion enabled (default false)
  slowMoMs: number // the number of milliseconds to slow down the browser by (default 500)
  keyboardDelay: number // the number of milliseconds between key presses (default:20)
  defaultBrowser: 'chromium'|'firefox'|'webkit' // the default browser to use (default: chromium)
  browserSizes: Record<string,string> // the default browser sizes to use, in the form "widthxheight"
  // (default: { mobile: "480x640", tablet: "1024x768", desktop: "1920x1080", widescreen: "3440x1440" })
  defaultBrowserSize: string // the default browser size to use (default: mobile)
  accessibilityExcludes: string|string[] // any elements to exclude from accessibility testing
  networkResourceTypes: string[] // resource types recorded in world.network, or ["*"] for all (default: ["fetch","xhr"])
  launchOptions: LaunchOptions // passed to Playwright's browserType.launch(); per-browser options can be nested under chromium/firefox/webkit (default: {})
  contextOptions: BrowserContextOptions // passed to Playwright's browser.newContext() for every identity (default: {})
}>
```

For example, to use the system's Chrome and allow microphone access:

```ts
worldConfig: {
  launchOptions: {
    chromium: {
      executablePath: '/usr/bin/google-chrome',
      args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
    },
  },
  contextOptions: { permissions: ['microphone'] },
}
```

The `@browser` and `@slowmo` tags still override `headless` and `slowMo`, and the `@nojs` tags
override `javaScriptEnabled`.

### Kinds of clicks

`I click`, in any of the clicking steps, can be any kind of click: `double-click`, `triple-click`,
`right-click` or `middle-click`, with any modifier keys in front: `Shift-click`, `Alt-double-click`,
`ControlOrMeta-click`. The modifiers are `Control`, `Meta`, `ControlOrMeta` (Cmd on a Mac and Ctrl
elsewhere), `Shift` and `Alt`.

```gherkin
When I double-click the "Name" cell
And I Shift-click "Row 3"
```

### Looking at one region of the page

```gherkin
When I look at the "Billing" region
And I click the "Save" button
Then I should see "Address"
When I look at the full page
```

While a region is set, every step only looks inside it, including your own steps that use
`world.page`: its locator methods (`getByRole`, `getByText`, `locator`, …) and `screenshot` are
scoped to the region. Navigation, the keyboard, the mouse (page coordinates), `evaluate` and the
URL are not. Regions can be nested, belong to the current identity, and stay until
`I look at the full page` (navigating doesn't clear them, since single-page apps
often change the page without navigating). Use `world.fullPage` for the real, unscoped page.

For a single step, the most common steps can also name the region inline:
`I click the "Save" button in the "Shipping" region`, `I click "Home" in the "Billing" region`,
`I enter "Ada" in the "Name" input in the "Shipping" region`, `"Address" should (not) be in the "Billing" region`
and `a "Home" link should (not) be in the "Card" article`.

### How elements are matched

Text, accessible names (`the "Save" button`), labels and placeholders (`for "Name" I enter "Ada"`)
match partially and case-insensitively, so you don't have to write out a whole heading or message.
When several elements match and one of them matches exactly, the exact one wins: `the "Save" button`
is the "Save" button even when there is also a "Save draft" button. If two elements match exactly,
the step fails as ambiguous. For field values, meta tags and the URL, the verb decides: `should be`
is exact and `should contain` is partial.

Custom steps can use the same rule with `await world.getTarget(world.page, 'Save', 'button')`.

### Assertions in custom steps

Use `world.expect` instead of importing `expect` from Playwright, so that your assertions
wait for the configured `defaultTimeout` rather than Playwright's 5-second default:

```ts
Then('the {string} button should be red', async (world:PlaywrightWorld, name:string) => {
  await world.expect(world.page.getByRole('button', { name })).toHaveCSS('color', 'rgb(255, 0, 0)')
})
```

### Network requests

Requests made by the page are recorded in `world.network` (only `fetch` and XHR requests by
default; see `networkResourceTypes`), so steps can check them whether they happened before or
after the step started:

```gherkin
When I click "Save"
Then a POST request to "**/api/items" should have been made
And a request to "**/api/items" should have returned 201
And a request to "**/api/other" should not have been made
When I wait for a request to "/api/items"
And I wait for a GET request to "/api/items"
```

`I wait for a request` waits for it to finish. `should have been made` only needs it to have been sent.

URL patterns are globs if they contain `*` (`**` matches anything, `*` anything but `/`),
and otherwise match any part of the URL. Custom steps can use `world.waitForRequest(pattern, { method, status, finished })`.

### Copy and paste

```gherkin
When I select all in the "Name" textbox
And I copy the selection
And I paste the clipboard into the "Message" textbox
```

The steps are `I copy "…" to the clipboard`, `I select all`, `I select all in the "Name" textbox`,
`I copy the selection`, `I cut the selection`, `I copy the text in the "Intro" heading`,
`I paste from the clipboard`, `I paste the clipboard into the "Message" textbox`, and
`the clipboard should (not) be / contain / start with / end with "…"`. They use the real keyboard shortcuts and clipboard. They are
only supported in Chromium, which is the only browser where Playwright can grant clipboard
permissions; tag those scenarios `@chromium`.

### Testing APIs, with or without a browser

`world.request` is Playwright's [APIRequestContext](https://playwright.dev/docs/api/class-apirequestcontext).
In normal scenarios it shares cookies with the current identity's browser context. In scenarios
tagged `@nobrowser` no browser is launched at all, and `world.request` is a standalone context
using the configured `host` and `port` as its base URL:

```ts
When('I fetch {string}', async (world:PlaywrightWorld, path:string) => {
  world.data.response = await world.request.get(path)
})
```

### Use @quickpickle/playwright in CI

In order to run playwright tests in CI, you'll need to set up the playwright browsers.
See [quickpickle's release.yml Github action] for example.


[quickpickle]: https://github.com/dnotes/quickpickle
[QuickPickle]: https://github.com/dnotes/quickpickle
[Playwright]: https://github.com/microsoft/playwright
[quickpickle's release.yml Github action]: https://github.com/dnotes/quickpickle/blob/main/.github/workflows/release.yml