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

@quickpickle/playwright provides step definitions for testing the UI of any web application. These
are available in the following files, which can also be imported in your setup files:

```ts
// tests/tests.steps.ts
import '@quickpickle/playwright/actions'
import '@quickpickle/playwright/outcomes'
```

The steps implement [@quickpickle/web-spec](../web-spec), an executable specification of a shared
language for web UI testing, and pass all of its examples in Chromium. Its
[grammar](../web-spec/GRAMMAR.md) lists every sentence, and its [glossary](../web-spec/GLOSSARY.md)
defines every word. Most sentences describe an element with its name and a word:

```gherkin
When I enter "Ada" in the "Name" input
And I click the "Save" button
Then the "Saved" alert should be visible
And the 2nd "Item" row should contain "Ada"
And the title should start with "Welcome"
And the "Save" button should not be disabled
```

The word is an ARIA role, `image`, `input` (any form control, by its label or placeholder), `iframe`,
`video`, `audio`, or `element`, for which the name is a CSS selector. Anything else is an error when the step runs.

The library also has one kind of step the spec doesn't have yet: comparing an unnamed screenshot with one from an
earlier run (`Then the screenshot should match`). Every step has a negative priority, so a step with the same shape in
your own project takes over.

Upgrading from 1.x? See [Migrating to 2.0](#migrating-to-20).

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
  defaultTimeout: number // timeout in ms for actions and assertions (default: 2000)
  actionTimeout: number // timeout in ms for actions like click and fill; unset or 0 uses defaultTimeout (default: unset)
  navigationTimeout: number // timeout in ms for navigation; 0 uses defaultTimeout (default: 4000)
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

### Several browsers in one scenario

A scenario can use a separate browser context for each person, role or device. In your own steps, each `{actor}` in a scenario is an identity in the world: see `world.identity`, `world.setIdentity()` and `world.withIdentity()`. Say which ones your project has in a setup file:

```ts
// tests/tests.steps.ts
import { defineParameterType } from 'quickpickle'

defineParameterType({ name: 'actor', regexp: /Alice|Bob|(?:a|an|the) laptop|(?:a|an|the) admin/ })
```

`I` and `the user` are always there, and mean the current browser. A name written with an article takes any article, so `an admin` and `the admin` are the same browser, called `admin`. A name written without one takes none. `/an admin/` works too, but you'll get a warning, because your editor reads the regexp as written.

Scenarios can then use those names:

```gherkin
Given a browser for Bob
When I create a private note called "Secret"
Then I should see "Secret"
And Bob should not see "Secret"

When Bob clicks the "Send" button
Then I should see "New message"
```

- **Actions (`When` steps) can name any browser,** in first or third person. As with `a` and `an`, the verb isn't checked.
- **`I` and `the user` are the current browser,** and only `I am Bob` or `I am using the laptop` changes which that is. You can also call `world.setIdentity('Bob')` from a step of your own, such as `Given I am logged in as Bob`.
- **`{actor} should see` is the only Outcome (`Then` step) that can name a browser.** The rest are about the current browser.
- **An actor has to be set up in the scenario,** with `a browser for Bob`, `the following browsers:` with a table, `I am Bob`, or your own code. Every identity has a browser, except in `@nobrowser` scenarios.
- **To set them up from tags,** so that scenarios don't have to:
  ```ts
  class World extends PlaywrightWorld {
    async init() {
      await super.init()
      if (this.tagsMatch(['@alice'])) await this.newIdentity('Alice')
    }
  }
  setWorldConstructor(World)
  ```
- **Without Playwright,** such as for API tests, `{actor}` works the same way with `setWorldConstructor(withIdentities(QuickPickleWorld))`, from `quickpickle/identities`.
- **A new browser opens where the current one is,** unless the network is off.

#### `{actor}` in your own steps

An `{actor}` that **starts** a pattern says who does the step. It isn't passed to your function: the step runs as that identity, so `world.page` is theirs.

```ts
When('{actor} invite(s) {actor}', async (world, invitee) => {
  // world.identity is the inviter, and invitee is the other actor's identity name
})
```

- Any other `{actor}` is an ordinary parameter, without its article. `I` and `the user` arrive as the current identity's name (`default` until `I am ...` changes it).
- The leading actor needs a browser already, or the step fails.
- `(then ){actor} ...` doesn't *start* with the actor, so it's passed in. Regular expression patterns get no handling: use `world.withIdentity()`.
- Names in data tables and doc strings arrive as written.
- A transformer of your own for `actor` has to return an identity name.
- If your project uses several actors, override standard steps with `{actor}`: a pattern starting `I ...` replaces the step for `I` only.

**Be careful with the next sentence after an Action in another browser.** It's still about the current browser:

```gherkin
Given I am Alice
When Bob goes to "/admin"
Then the "Delete" button should not exist    # This is about Alice's browser, not Bob's
```

If you mean Bob's, write `Given I am Bob` first, or `Then Bob should not see the "Delete" button`.

**Things that are shared or set for all:**

- `the network is offline` and `the browser size is mobile` apply to every browser, including those opened later. `the network becomes offline` and `I resize the browser to mobile` change one.
- The clipboard is shared between browsers, because Chromium's is.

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
`I click the "Save" button in the "Shipping" region`, `I enter "Ada" in the "Name" input in the "Shipping" region`,
`"Address" should (not) be in the "Billing" region` and `the "Home" link should (not) be in the "Card" article`.

### How elements are matched

Text, accessible names (`the "Save" button`), labels and placeholders (`the "Name" input`)
match partially and case-insensitively, so you don't have to write out a whole heading or message.
When several elements match and one of them matches exactly, the exact one wins: `the "Save" button`
is the "Save" button even when there is also a "Save draft" button. If two elements match exactly,
the step fails as ambiguous. For field values, meta tags and the URL, the verb decides: `should be`
is exact and `should contain` is partial.

Custom steps can use the same rule with `await world.getTarget(world.page, 'Save', 'button')`.

When several elements match, what happens depends on what the sentence is for: `should exist` needs at least one, while `I click` needs exactly one, and an error says how to pick. See "Several elements" and "What the words don't promise" in the [grammar](../web-spec/GRAMMAR.md).

In your own steps, `world.getNamed()` fails on several matches unless you pass `{ several: true }`.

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
When I wait for a request to "/api/items"
```

URL patterns are globs if they contain `*` (`**` matches anything, `*` anything but `/`),
and otherwise match any part of the URL. Custom steps can use `world.waitForRequest(pattern, { method, status, finished })`.

### Copy and paste

`I select all( in the "Name" textbox)`, `I copy the selection`, `I paste from the clipboard`, `the clipboard contains "…"`
and `the clipboard should contain "…"` use the real keyboard shortcuts and clipboard. They are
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

## Migrating to 2.0

2.0 replaces the step definitions with those of [@quickpickle/web-spec](../web-spec), where there's one way to say
anything. The world's options haven't changed. Run your scenarios, because any step
that has gone is reported as undefined, along with its location.

| 1.x | 2.0 |
|---|---|
| `I am on "/x"`, `I visit "/x"`, `I navigate to "/x"` | `I go to "/x"` |
| `I am on the front page` | `I go to the home page` |
| `I load the file "x"` | `I load the "x" file` |
| `I click on "x"`, `I tap "x"`, `I press the "x" button` | `I click "x"`, `I click the "x" button` |
| `I double click "x"` | `I double-click "x"` |
| `I focus "x"`, `I activate the "x" link` | `I focus the "x" link` |
| `for "Name" I enter "x"`, `for "Name" I fill in "x"`, `for "Name" I select "x"` | `I enter "x" in the "Name" input` |
| `for the "Name" textbox I type "x"` | `I type "x" in the "Name" textbox` |
| `for "Name" in the "Card" article I enter "x"` | `I enter "x" in the "Name" input in the "Card" article` |
| `I fill in the following fields:` | `I enter the following:`, with a word in each row: `\| Name \| input \| Ada \|` |
| `I check "x"`, `I uncheck "x"` | `I check the "x" input`, `I uncheck the "x" input` |
| `I type the following keys: Tab Tab` | `I press Tab Tab` |
| `the value of "x" should be "y"` | `the "x" input should be "y"` |
| `the value of the "x" textbox should include "y"` | `the "x" textbox should contain "y"` |
| `the text "x" should be visible` | `"x" should be on the page`, or `I should see "x"` |
| `I should see "x" in the "y" region` | `"x" should be in the "y" region` |
| `I should see a "x" link in the "y" article` | `the "x" link should be in the "y" article` |
| `I should see an "li" element with the text "x"` | `"x" should be in an "li" element` |
| `the "x" link should be blurred` | `the "x" link should be unfocused` |
| `the "x" link should be invisible` | `the "x" link should be hidden` |
| `the "x" link should be inside the viewport` | `the "x" link should be in the viewport` |
| `the meta tag "x" should be "y"`, `the metatag "x" should be "y"` | `the "x" metatag should be "y"` |
| `the "title" metatag should be "x"` | `the title should be "x"` |
| `the browser should be "x"` | Unchanged |
| `the user agent should be "chromium"` | `the browser should be "chromium"` |
| `the user agent string should contain "x"` | `the user agent should contain "x"` |
| `I take a screenshot named "x"` | `I take a "x" screenshot` |
| `the screenshot "x" should match` | `the "x" screenshot should match` |
| `the screenshot "x" of the "y" link should match` | `the "x" screenshot of the "y" link should match` |
| `a request to "x" should have returned status 200` | `a request to "x" should have returned 200` |
| `I wait for the request to "x" to finish` | `I wait for a request to "x"` |
| `I wait for 100ms`, `I wait 1 second` | `I wait 100ms`, `I wait 1000ms` |
| `the "x" link should be attached`, which always failed | `the "x" link should exist` |
| `I select all the text in the "x" textbox` | `I select all in the "x" textbox` |
| `I am looking at the "x" region` | `I look at the "x" region` |
| `the clipboard contains "x"` | `I copy "x" to the clipboard` |
| `a user "Bob"`, `a "Bob" browser`, `an "admin"` | `a browser for Bob`, after adding `Bob` to the `actor` parameter |
| `I am "Bob"`, `as "Bob"`, `I am the "Bob" user` | `I am Bob` |
| `I am using the browser of "Bob"` | `world.setUsingBrowser('Bob')` in a step of your own |
| `I copy`, `I paste` | `I copy the selection`, `I paste from the clipboard` |
| `the browser size is set to 200 x 800` | `the browser size is 200 x 800` |

### Keeping the old steps for now

To move a project across a little at a time, also import the old steps:

```ts
// tests/tests.steps.ts
import '@quickpickle/playwright/actions'
import '@quickpickle/playwright/outcomes'
import '@quickpickle/playwright/actions.previous'
import '@quickpickle/playwright/outcomes.previous'
```

The first time each one runs, it warns with what to use instead. They're at priority -20, below the standard steps at -10, so any sentence that has a
standard step runs that one, with the behaviour described below. They will be removed in a later major version.

### What behaves differently

These apply whether or not you use the old steps:

- **Browser dialogs stay open** until a step answers them, with `I accept the browser confirm` or similar, where before
  Playwright dismissed them by itself. Any other step fails while one is open, and so does a scenario that ends with one still open.
  If your own `page.on('dialog')` listener answers them, remove it or use these steps.
- **`should be hidden` passes for something that isn't there.** To say an element is there but hidden, use
  `a hidden "x" button should exist`.
- **Names also match visible text,** for every role, so `the "Saved" alert` finds an alert by its text.
- **The `input` word only finds form controls.** A button or link with that label used to match too.
- **If you have your own `{actor}` parameter,** steps that start with it are no longer passed its value. See [`{actor}` in your own steps](#actor-in-your-own-steps).
- **The current browser only changes with `I am`,** which replaces every other identity step. Every action can now name a browser.
- **`the network is` and `the browser size is` apply to every browser,** and any opened later.
- **Timeouts are longer:** `defaultTimeout` is 2000ms instead of 1000ms, and `navigationTimeout` is 4000ms instead of 3000ms, so that a slow page gets a clear error. QuickPickle's `stepTimeout` is 5000ms instead of 3000ms. A step still finishes as soon as it succeeds, so only failures take longer.
- **`I enter "banana"` on a checkbox is an error.** It used to check the box.
- **Several matching elements:** each step now follows one of three meanings. See "Several elements" in the [grammar](../web-spec/GRAMMAR.md). `should be clickable` used to look at just the first.
- **`the url should be "/x"`** compares from the path, the same way `I go to "/x"` works. It used to compare the whole address.
- **An indeterminate checkbox isn't `unchecked`.** It used to be.
- **A select with several chosen** compares all of them: `should be "Red,Blue"`. It used to compare the first.
- **`I go to` can go from the current page.** An address like `#faq` or `next` goes from the page you're on, while `/x` still goes from `host`.
- **The word has to be one the library knows,** which now also includes `image`, `iframe`, `video`, `audio`, and ARIA 1.2 roles like `paragraph` and `meter`.
- **`world.recordNetwork`** records every tab, and `world.network` covers them all.
- **`the user agent should be "x"`** checks the real user agent. It used to check the browser type, which is now `the browser should be "x"`.
- **`I wait for a request`** waits for it to finish, while `a request should have been made` only needs it to have been sent.
