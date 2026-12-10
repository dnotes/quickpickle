# quickpickle

## 1.13.0-next.0

### Minor Changes

- 15448bf: Add `extendParameterType()`, so that a library can adjust a parameter type that projects define for themselves.
- 6b5128e: - Add `BeforeCall` and `AfterCall` hooks, for step libraries: they run around the call to a step definition, and `BeforeCall` can change its arguments.
  - Add `quickpickle/identities`: `withIdentities()` gives a world identities, and steps the `{actor}` parameter. A step whose pattern starts with `{actor}` runs as that actor, and isn't passed the name.
- 70fa187: The default `stepTimeout` is now 5000ms instead of 3000ms, the same as Cucumber.js, so that a slow step can report its own error first. So that this can work, the plugin now sets Vitest's `testTimeout` to 30000ms, unless a project has set its own, because Vitest's default of 5000ms would otherwise end the test first.

### Patch Changes

- e845b08: Step definitions are no longer passed a trailing `undefined` when the step has no data table or doc string, so rest parameters and `arguments.length` see only the step's parameters, as in Cucumber.

## 1.12.0

### Minor Changes

- 4f86442: `defineParameterType` takes an optional priority, so a parameter type can be overridden like a step definition, and parameter types no longer have to be defined before the steps that use them.
- 3ecfa51: Fixed an error with the Markdown parser failing to parse more than 1 .feature.md file in a project.
  Also exports `parseGherkin` and `getStepType`, for use by @quickpickle/storybook.
- ec7c245: New built-in `{should}` parameter type: "should" / "should not" (also in capitals) as a boolean.
- 4e79cbe: Step definitions and hooks get the world as `this`, and the new `stepStyle: 'cucumber'` config calls step definitions Cucumber-style. Built-in step libraries always use the world-first style.

### Patch Changes

- 59f607c: Failing Background steps now point to their own line in the feature file.
- 8a57548: Fixed the published type declarations under `moduleResolution` `node16`/`nodenext`: relative imports in the source now carry `.js` extensions, so the emitted `.d.ts` files resolve and `Before`, `setWorldConstructor` etc. are no longer `any`.
- ba932d7: Scenario Outlines now render every `Examples:` table, and each row inherits the tags of its own `Examples:` table.
- 75a635b: Fix "Ambiguous step" and duplicate parameter type errors when steps are defined directly in a setup file with Vitest's `isolate: false`.
- 3d6ac4a: Step definitions are no longer passed a trailing `undefined` when the step has no data table or doc string, so rest parameters and `arguments.length` see only the step's parameters, as in Cucumber.
- 4f77adb: A step definition that uses an undefined parameter type no longer breaks every other step; undefined steps list such definitions.
- 633ec90: `vite` is now a type-only import and an optional peer dependency.

## 1.11.2

### Patch Changes

- 7da6c2b: fix: make pixelmatch an optional peer dependency for quickpickle (thx @matus-sabo)

## 1.11.1

### Patch Changes

- 61ecd0f: update dependencies

## 1.11.0

### Minor Changes

- 4f1d105: Add a "priority" for step definitions, settable when the steps are added with `Given`, `When`, or `Then`. This is a non-breaking change for the QuickPickle API, allowing some step definitions to overlap and override others. An example from the playwright library follows: These two step definitions would overlap for the step `the "description" metatag should contain "this text"`, so the second step definition is added with a higher priority.

  ```ts
  // File: packages/playwright/src/outcomes.steps.ts
  Then(
    "a/an/the (value of )(the ){string} {word} should contain/include/be/equal {string}",
    fn,
    -10
  );
  Then(
    "the {string} meta( )tag should contain/include/be/equal {string}",
    fn,
    -9
  );
  ```

  If two matching step definitions have the same priority, an error is thrown.

  All step definitions provided by QuickPickle modules should have a priority below 0 (the default priority), so that custom step definitions should override any standard step definitions by default.

- 910537f: Added support for visual regression testing even for images of different sizes. To enable this, add `screenshotOptions.resizeEnabled: true` in the worldConfig.
- 7a5d256: Removed the AriaRole parameter type, in favor of a standard {word} and an override system (next)
- 453fc99: Added "@should-fail" to the default list of fail tags.
- d028ff2: Add parsing for DocString data with media types of `json` or `yaml`. Gherkin 6 syntax specifies that a `DocString` data type can have a `mediaType` property; this is an expansion to that syntax, providing automated parsing for data of types `json` or `yaml` (or `yml`). The parsed data will be available under the `data` property of the DocString variable. If the data doesn't parse properly, the parser will throw an error.

  ````gherkin
    Given the following data:
      ```yaml
        foo: bar
      ```
    Then the value of docString.data.foo should be "bar"
  ````

- ce4d62b: Fix: Vitest test extensions (skip,todo,etc.) work with QuickPickle explodeTags config. Before this, any tags in the `skipTags` config would skip all of the descendant scenarios, regardless of whether they were eventually exploded out of the tags array for the individual scenario.

### Patch Changes

- 6361a20: Update js-yaml for security alert

## 1.10.1

### Patch Changes

- 6713729: Fix improper type for world.data - no more TS errors for storing arbitrary data there.

## 1.10.0

### Minor Changes

- f14aafc: - Made the VisualWorld.getScreenshotPath method idempotent
  - Added projectRoot getter to QuickPickleWorld
- 596516b: Added an "AriaRole" parameter type, matching all Aria roles
  as well as the quickpickle-specific extensions "input" and "element"

  @quickpickle/playwright now uses this matcher instead of {word} for
  matching visual elements on the page.

- 1619ff4: Added a "weight" property to Hooks for ordering.

  @quickpickle/playwright uses the new weight property to ensure that
  its After hook gets run last (weight:99), so that there will still
  be a browser in other After hooks. The upshot of this is that now
  you can write hooks like the following, which takes a screenshot
  after any Scenario with the proper tag:

  ```ts
  After("@screenshot", async (world: PlaywrightWorld) => {
    await world.screenshot();
  });
  ```

- cead779: This release adds new interfaces and world constructor class for a "VisualWorld"
  to QuickPickle main library. All visual testing libraries (Playwright, Vitest Browser)
  should implement the VisualWorldInterface, and may extend the VisualWorld class,
  which encapsulates helpful functionality for screenshots.

## 1.9.0

### Minor Changes

- e617638: Added new VisualWorld base class and interface

  - the VisualWorld class provides some basic functionality related to screenshots,
    so that any descendant classes will not have to do things like parse their own
    screenshot filenames or implement their own image diff solution.

  - the VisualWorldInterface defines a set of helper methods to be implemented by
    descendant classes.

## 1.8.0

### Minor Changes

- 8a32a09: Add a true path sanitizer to the base World object

  BREAKING CHANGE:

  The base world object no longer has a public `projectRoot` property.
  Instead of constructing paths that way, developers should use the
  `world.fullPath()` method to get the full path to a file or subfolder.
  This should ensure that only files below the projectRoot are accessed.

  Playwright and Browser world constructors no longer have the
  sanitizeFilepath method. Instead, there is a new "sanitizePath"
  method on the base World, which should be relatively safe even
  for user input, avoiding path traversal and the like.

## 1.7.1

### Patch Changes

- 9145a9c: fixed types from last update

## 1.7.0

### Minor Changes

- 1cf8cca: update dependencies
- 1162c84: feat: added stepTimeout option for quickpickle

### Patch Changes

- 2e7530d: updating packages
- 094f7dd: rollup config and hoisting for vitest browser
- 7ad035c: fix: some errors would error when formatting stack

  In some environments, errors during step execution are
  not formatted correctly, leading to another error that
  is very unhelpful. This commit works around that problem.

- ab52cf6: fix: removed dependency on @cucumber/cucumber for DataTable

  The DataTable model from @cucumber/cucumber is now mirrored by
  QuickPickle because including it from the cucumber-js package
  brought all the test runner stuff with it, which was too big
  and messed up anything that tried to run in the browser.

## 1.6.2

### Patch Changes

- 156ee84: Use vite/vitest root directory for QuickPickle World projectRoot.
- 375fd69: Fix and optimize lodash imports for CommonJS

## 1.6.1

### Patch Changes

- 2626333: Render empty Features and Rules without errors.
- 4ce1543: added "data" property to World interface and variable
- d4d5717: Fix DataTables and DocStrings replacements in Scenario Outlines

## 1.6.0

### Minor Changes

- 2611f1d: Added support for [custom parameter types], exactly as in CucumberJS.
  A simple example:

  ```ts
  // Step definition file
  defineParameterType({
    name: "updown",
    regexp: /(up|down)/,
  });
  Given("a number {int}", (world, num) => {
    world.number = num;
  });
  When("the number goes {updown} {int}", (world, updown, num) => {
    if (updown === "up") world.number += num;
    else world.number -= num;
  });
  Then("the number should be {int}", (world, num) => {
    expect(world.number).toBe(num);
  });
  ```

  ```gherkin
  Feature: Custom parameter types
    Scenario: The number
      Given a number 4
      When the number goes up 5
      Then the number should be 9
  ```

  [custom parameter types]: https://github.com/cucumber/cucumber-js/blob/main/docs/support_files/api_reference.md#defineparametertypename-preferforregexpmatch-regexp-transformer-useforsnippets

### Patch Changes

- a28faaa: Snippets are now well supported, producing async/await javascript with appropriate variables.
- 0ddc22b: moved readme file for npmjs.com

## 1.5.5

### Patch Changes

- 3241e3e: remove console.log()s. /oops

## 1.5.4

### Patch Changes

- a5742b4: Fix tagged hooks to match [@cucumber/cucumber implementation].
  Tagged hooks are hooks that only run in the context of certain tags;
  for example, a BeforeAll hook that only starts the server for
  Features tagged with "@server".

  This change also adds info about the Feature to the "common" variable.

  [@cucumber/cucumber implementation]: https://github.com/cucumber/cucumber-js/blob/main/docs/support_files/hooks.md

## 1.5.3

### Patch Changes

- ffa86bf: Added common variable should to BeforeAll and AfterAll hooks.
  In your support files, you can get or set variables that should be
  common (shared) across all the tests in the Feature file.

  In general it is not good testing practice to use this for anything
  other than setup and teardown; for example, you might start a server
  and save the port in BeforeAll, then tear it down in AfterAll.

  Here is a ridiculous example demonstrating the functionality:

  ```ts
  import { BeforeAll, AfterAll, AfterStep } from "quickpickle";
  BeforeAll(async (common) => {
    common.totalSteps = 0;
  });
  AfterStep(async (world) => {
    world.common.totalSteps++;
  });
  AfterAll(async (common) => {
    expect(common.totalSteps).not.toBeFalsy();
  });
  ```

- dee9d4b: Fixed errors in the hook implementations.

## 1.5.2

### Patch Changes

- 2bb4509: Fixed several errors in rendering, including:

  - \`Backticks` and ${variables} were not escaped properly in Scenario Outlines
  - Backslashes were not escaped properly in other strings

## 1.5.1

### Patch Changes

- db82746: Fixed problems with Scenario Outline rendering; under the following conditions,
  and probably some others, the renderer would fail.

  - If a parameter were named "context"
  - Any regex characters (e.g. \*) in a parameter name
  - Having a ton of examples
  - If a parameter name started with a number

## 1.5.0

### Minor Changes

- 974e09d: ## Configuration of the world variable

  QuickPickle now handles setting up the WorldConfig for any world builder
  that extends the QuickPickleWorld class. That worldConfig is now accessable
  in world.info.config.worldConfig, and in the read-only getter world.worldConfig.

  The @quickpickle/playwright plugin has been updated to use the new API.

  Any world builder classes using the old API will continue to function as before
  for the time being.

  ## New API available for "soft" failure

  Occasionally you may want to allow a scenario to continue running even after
  a step has failed. Some use cases might be:

  - to check the nature of the error thrown in a previous step
  - to see all the errors from a longer list of steps
  - to take a screenshot if there are any errors

  There is now an API for this purpose: Scenarios can be tagged for "soft" failure.
  The default tags are "@soft" or "@softfail", which can be configured at "softFailTags".
  Scenarios tagged for soft failure will continue to run until the end of the Scenario,
  and the Before and After hooks will be run as well. Any errors will be collected in
  world.info.errors. If there are errors after the last step and After hooks have run,
  then the Scenario will fail.

  Note that this is analogous but slightly different from soft assertions in other
  test frameworks like Vitest and Playwright, in that if you don't clear out the
  accumulated errors, the Scenario will still fail at the end.

## 1.4.0

### Minor Changes

- 4e4a90f: feat: add tags to test names for Vitest readouts

## 1.3.0

### Minor Changes

- f350d15: - changed tagsMatch API for QuickPickleWorldInterface -- it now returns string[] or null,
  which makes it easier for other plugins to get matching tags from a list.

  - added browser sizes to PlaywrightWorld; they can be chosen with tags or set via a Gherkin step.

- 94902af: feat: several additions to QuickPickleWorldInterface, fix explodeTags, refactor

  feat: add QuickPickleWorld.toString() function that renders to a single descriptive line
  feat: add QuickPickleWorld.info.stepIdx, to get the line number of the step within the scenario
  feat: add QuickPickleWorld.info.explodedIdx, to get the index number for exploded tags
  chore: renamed "qp" function to "gherkinStep", for better readability in traces
  fix: fixed the explodeTags functionality when rendering
  test: added tons of tests for the explodeTags functionality

## 1.2.4

### Patch Changes

- aa3d7f3: Added vitest as peer dependency

## 1.2.3

### Patch Changes

- ed86abd: feat(main): changes for playwright completion

  feat: added tagsMatch to default world object
  feat: added index for "exploded" tags as decimal on info.line
  test: updated tests for decimal line numbers
  fix: fixed circular dependency between index.ts and render.ts

## 1.2.2

### Patch Changes

- b3f2ba4: Fixed config inheritance
- 3eacaac: allow "exploding" tags (tags that make multiple tests for each combination)

## 1.2.1

### Patch Changes

- e23b37b: Fixed types and config passing for vite plugin

## 1.2.0

### Minor Changes

- 8f5f661: Release playwright extension, and many fixes to make it work.

## 1.1.2

### Patch Changes

- e11bbcb: Added vitest test context to playwright as world.context.

## 1.1.1

### Patch Changes

- c7e9292: Fixed ensure all tags configs are normalized

## 1.1.0

### Minor Changes

- Added support for Vitest features through tags. Defaults are as follows:

  - '@todo' or '@wip' tags will use `test.todo`
  - '@skip' tags will use `test.skip`
  - '@fails' tag will use `test.fails`
  - '@concurrent' tag will use `test.concurrent`
  - '@sequential' tag will use `test.sequential`

  These can be configured in the config object passed to quickpickle.

## 1.0.0

### Major Changes

- Initial release of QuickPickle
