# @quickpickle/web-spec

An executable glossary for testing the UI of any web application in Gherkin.

Most projects have two layers of tests. One uses language specific to the project, and tests *what* it lets people do. The other tests *how*
people do it, and that language is the same for every web application: click the save button, the name field should be required. This package
defines that shared language, so that nobody has to write those steps again.

It's a specification, like the one for CommonMark: readable by people, and runnable against any implementation.

**Status:** an early draft of the first version, published as a preview (`npm i -D @quickpickle/web-spec@next`). The name may still change. It has only been run in Chromium.

## What's in it

| File | What it is |
|---|---|
| [`GLOSSARY.md`](GLOSSARY.md) | Every term and what it means. Generated from `spec/` |
| [`GRAMMAR.md`](GRAMMAR.md) | The binding part: every sentence pattern, and the words its slots accept |
| [`parameter-types.json`](parameter-types.json) | The slots, in a form code can read |
| [`spec/`](spec) | One entry per term: its definition, its rules, and runnable examples |
| [`COVERAGE.md`](COVERAGE.md) | What's covered and what's left, compared with the standards. Generated from `coverage/` |

There is no runtime code. The scripts are a lint, the generators for the glossary and coverage report, and a way to refresh the source lists.

## How to read an entry

Each entry in `spec/` is ordinary Markdown, and also a Gherkin file:

| Part | Written as | What it's for |
|---|---|---|
| Definition | Text under `# Feature:` | What the word means, and where that meaning comes from |
| Rules | `## Rule:` | What must be true of that word |
| Examples | `### Example:` | A test page and sentences that prove the rule |

An example tagged `@fails` proves that a step fails when it should. One tagged `@flaky` has been seen to fail now and then in repeated runs, so a single failure there may mean nothing.

## How to test a library against it

A library needs four things:

**1. Include the spec in its tests.** The files are in `node_modules`, which Vitest skips by default:

```ts
test: {
  include: ['node_modules/@quickpickle/web-spec/spec/**/*.feature.md'],
  exclude: [],
}
```

**2. Supply the one step the spec can't define,** which loads a test page. Use a real address rather than `about:blank`, because
features such as the clipboard don't exist there. With Playwright, a route can serve the page from an address that doesn't exist:

```ts
Given('the page contains:', async (world, html) => {
  await world.browserContext.route('https://spec.test/**', (route) => {
    return route.fulfill({ contentType: 'text/html', body: html.toString() })
  })
  await world.page.goto('https://spec.test/')
})
```

The same page answers at every path, so that links and history can be tested. A few paths are different, because the examples need them:

| Path | Answers with |
|---|---|
| `/short.wav` | A silent WAV file, 0.3 seconds long |
| `/long.wav` | A silent WAV file, 30 seconds long |
| `/status/<code>` | An empty response with that status, such as `/status/404` |
| `/never` | Nothing: the request never finishes |

**3. Add the spec's names for actors.** The examples use `Alice`, `Bob`, `the laptop` and `an admin`, besides `I` and `the user`. The pattern for them is the `actor` parameter in [`parameter-types.json`](parameter-types.json). A library doesn't have to offer these names to its users, only a way for them to add their own. The test page has to answer in every browser, including those opened later.

**4. Report steps it doesn't have as failures.** `@fails` passes on any error, so without this, a missing step would count as the correct
failure. A lowest-priority step that matches anything can take care of it. See
[`packages/playwright/tests/spec-adapter.steps.ts`](../playwright/tests/spec-adapter.steps.ts).

`@quickpickle/playwright` runs the spec as part of `pnpm test`, or alone with `pnpm test:spec`.

## How completeness is checked

The check compares the spec with the standards, and with its own grammar. Every item needs a decision in
[`coverage/decisions.json`](coverage/decisions.json):

| Status | Means | Must name |
|---|---|---|
| `covered` | An entry with at least one example lists this item | The entry |
| `planned` | An entry is due to cover this in the first version | The entry |
| `later` | Not in the first version | The issue |
| `excluded` | Deliberately left out | The reason |

The sources are saved in [`coverage/sources/`](coverage/sources), with the version each came from and the rule for what's kept. `pnpm sources` refreshes them, and
anything new then fails `pnpm test` until someone decides what to do with it. Refreshing is the only step that needs a network connection.

An entry says what it covers in its definition, in lines like `- **ARIA role:** `button``. It can use `ARIA role`, `ARIA state`, `HTML`, `DOM events`, `Pattern` and
`Words`, for properties, verbs and other words from the grammar.

This only shows that every item has been considered. It can't show that an entry is any good, or find something missing from every list.

## How to add an entry

Add a file to `spec/nouns`, `spec/verbs` or `spec/properties`, named after its Feature. Then:

```sh
pnpm lint        # checks the entries
pnpm glossary    # regenerates GLOSSARY.md
pnpm coverage    # regenerates COVERAGE.md, and reports any item with no decision
pnpm test        # checks all of this, and that both generated files are up to date
```

The parser accepts almost anything, and some of what it accepts means an example passes without testing what it appears to test. The lint
rejects these:

| Problem | What the parser would do |
|---|---|
| A misspelled keyword (`* Thenn ...`), or no keyword | Drop the line, so the example still passes |
| A code fence after a step, even with prose between them | Attach it to that step. Use `~~~` for illustrations |
| An example with no steps, or no `Then` | Pass without checking anything |
| A tag without backticks | Ignore it |
| Anything before `# Feature:`, or a second `# Feature:` | Use the wrong name, or merge the two |
| A sentence that isn't in the grammar | Run it, so that libraries could never agree |
| `@fails` on a pattern no ordinary example shows working | Pass for the wrong reason |

It also checks the spec as a whole, so that a step can't conform by doing nothing:

| Problem | Why it matters |
|---|---|
| A pattern no ordinary example uses | Nothing shows that it works |
| A pattern with `should` that no `@fails` example ends with, for either `should` or `should not` | It could always pass that way, and every example would still pass |
| An `{elementProperty}` value with no `@fails` example, either way | The same |

In a `@fails` example, the step expected to fail is the last one, not counting one that answers a browser dialog. A dialog left open fails the scenario by itself, so it has to be answered afterwards, or the step could pass and the example would still fail.
