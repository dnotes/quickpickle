# QuickPickle Storybook

Write Storybook stories as Gherkin feature files. Each Scenario becomes a story: its
`Given` steps set up the story's args, and its `When`/`Then` steps run as the story's
play function, labelled step by step in the Interactions panel.

It works with any Vite-based Storybook framework (Svelte, Vue, React, …), and with
both classic `.feature` files and Gherkin in Markdown (`.feature.md`).

## Setup

```js
// .storybook/main.js
export default {
  framework: '@storybook/svelte-vite', // or vue3-vite, react-vite, …
  stories: ['../src/**/*.feature', '../src/**/*.feature.md'],
  addons: ['@quickpickle/storybook'],
};
```

Then write a feature file next to the component it describes:

```gherkin
# src/lib/Button.feature
Feature: Button

  @fn:onclick
  Scenario: Primary
    Given the component is "primary"
    When I click on the "Button" button
    Then the "Button" button should have a "click" count of 1
```

The component is found from the file name (`Button.feature` → `Button.svelte`,
`Button.vue`, `Button.tsx`, …), and the story title comes from the Feature name.
The steps used here aren't built in: a library of step definitions is planned, and
until then you define your own, as shown under [Step definitions](#step-definitions).

## How Gherkin maps to Storybook

| Gherkin | Storybook |
| --- | --- |
| `Feature` | The component's stories; its name is the title, and its description is the docs description |
| `Background` | Args and argTypes shared by every story |
| `Rule` | A group of stories sharing tags, decorators and Background |
| `Scenario` | One story |
| `Scenario Outline` + `Examples` | One story per example row |
| `Given` steps, up to the first `When`/`Then` | The story's **args**, worked out when the file is compiled, so they show in Controls and docs |
| Every step from the first `When`/`Then` on | The story's **play function** |

Because setup steps run when the file is compiled, everything they set is visible
in Storybook before the story runs, and you can still change it in Controls.

## Step definitions

Step definitions go in `*.steps.js` (or `.ts`) files anywhere under the directories
your `stories` globs point at. Each file is loaded both when features are compiled
(for setup steps) and in the browser (for play-function steps).

```js
import { defineSetupStep, When, Then } from '@quickpickle/storybook';
import { expect } from 'storybook/test';

// Setup step: runs at compile time, and changes the story's args, argTypes or parameters
defineSetupStep('the component is {string}', (draft, prop) => {
  draft.args[prop] = true;
});

// Runtime steps: run in the play function, with a World that has
// Storybook's `canvas`, `canvasElement`, `userEvent` and `args`
When('I click on the {string} {word}', async (world, name, role) => {
  await world.userEvent.click(await world.canvas.findByRole(role, { name }));
});
```

A `Given` with no matching setup step stops the build, with the file and line of the step.

## Tags

In Gherkin syntax, all tags are arbitrary, the meaning to be determined by the
test framework's implmentation. QuickPickle implements some tags that map to
Vitest functionality, like "@skip" and "@fails", and the Storybook extension
also implements a few tags as listed below.

In `.feature.md` files, tags go in backticks: `` `@decorator:ClickCounter` ``.

### Decorators and spies

- `@decorator:Name` wraps the stories in decorator `Name`, imported from a `decorators`
  module next to the feature file or the component (or set with the `decorators` option).
- `@fn:argName` sets the arg to a spy (`fn()` from `storybook/test`), e.g. `@fn:onclick`.

### Storybook parameters

- layout:
  - `@centered` -> `{ layout: 'centered' }`
  - `@fullscreen` -> `{ layout: 'fullscreen' }`
  - `@padded` -> `{ layout: 'padded' }`

### Storybook tags

All other Cucumber tags are passed through as Storybook tags. For example, `@autodocs`,
`@experimental`, or `@deprecated` in a feature file become `autodocs`, `experimental`,
and `deprecated` tags in Storybook metadata.

Storybook already recognizes several built-in tags, including `dev`, `manifest`, `test`,
`autodocs`, `play-fn`, and `test-fn`. See the official Storybook tags documentation:
[https://storybook.js.org/docs/writing-stories/tags](https://storybook.js.org/docs/writing-stories/tags).

## Front matter

`.feature.md` files can optionally start with front matter:

```yaml
---
title: Forms/Button          # instead of the Feature name
component: ./Button.svelte   # instead of finding it from the file name
decorators: [ThemeProvider]  # applied to every story
---
```

## Options

```js
addons: [{
  name: '@quickpickle/storybook',
  options: {
    componentDir: '../src/lib',      // where else to look for components
    decorators: './decorators.js',   // the module for @decorator: tags
    steps: ['../src/**/*.steps.js'], // step definition files
  },
}],
```

Relative paths are resolved from the `.storybook` directory.
