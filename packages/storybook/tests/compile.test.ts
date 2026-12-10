import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { compileFeature } from '../src/compile';
import { clearSetupSteps } from '../src/setup';
import { loadCsf } from 'storybook/internal/csf-tools';

const features = path.resolve(__dirname, 'features');
const svelte = path.join(features, 'svelte');

/** Compiles a feature file from tests/features, with components from the Svelte folder. */
const compile = (file: string, src = fs.readFileSync(path.join(features, file), 'utf8'), id = path.join(features, file)) =>
  compileFeature(src, id, { componentDirs: [svelte], runtimeModule: '@quickpickle/storybook' });

/** Parses compiled CSF the way Storybook's indexer does. */
const index = (code: string, fileName = 'test.feature') =>
  loadCsf(code, { fileName, makeTitle: (t?: string) => t ?? 'untitled' }).parse();

beforeAll(async () => {
  clearSetupSteps();
  await import('./features/button.steps.js');
});

// A feature written for these tests, so the shared fixtures in tests/features can change freely.
// Setup steps come from tests/features/button.steps.js.
const buttonMd = `---
title: Example/Button
---

\`@autodocs\`
# Feature: Button

## Background:
* Given the following arguments:
    | name     | control | default | options               |
    | -------- | ------- | ------- | --------------------- |
    | primary  | boolean |         |                       |
    | type     | select  | button  | button, submit, reset |

## Scenario: Default

## Scenario: Primary
* Given the component is "primary"
* Then the "Button" button's class should include "primary"

\`@decorator:ClickCounter\` \`@fn:onclick\`
## Rule: Clicks

### Scenario: Clicks
* Given the component has a "type" of "submit"
* When I click on the "Button" button
* Then the "Button" button should have a "click" count of 1
`;

describe('a .feature.md file', () => {
  let code: string;
  beforeAll(async () => { code = await compile('Button.feature.md', buttonMd); });

  test('becomes one story per Scenario, titled from the front matter', () => {
    const csf = index(code);
    expect(csf.meta.title).toBe('Example/Button');
    expect(csf.indexInputs.map((s) => s.name)).toEqual(['Default', 'Primary', 'Clicks']);
  });

  test('a tag on the Feature, after front matter, becomes a meta tag', () => {
    expect(index(code).meta.tags).toEqual(['autodocs']);
  });

  test('finds the component from the file name', () => {
    expect(code).toContain(`import Component from ${JSON.stringify(path.join(svelte, 'Button.svelte'))}`);
  });

  test('Background setup steps become meta args and argTypes', () => {
    expect(code).toContain(`args: { "type": "button" }`);
    expect(code).toContain(`argTypes: {"primary":{"control":"boolean"},"type":{"control":"select","options":["button","submit","reset"]}}`);
  });

  test('Scenario setup steps become story args', () => {
    expect(code).toMatch(/export const Primary = \{\n  name: "Primary",\n  args: \{ "primary": true \}/);
  });

  test('@decorator: and @fn: tags on a Rule apply to its stories', () => {
    expect(code).toMatch(/export const Clicks = \{\n  name: "Clicks",\n  args: \{ "type": "submit", "onclick": fn\(\) \},\n  decorators: \[decorators\["ClickCounter"\]\]/);
    expect(code).toContain(`import * as decorators from ${JSON.stringify(path.join(svelte, 'decorators', 'index.js'))}`);
  });

  test('runtime steps keep their line numbers in the original file, past any front matter', () => {
    const lines = buttonMd.split('\n');
    const play = code.match(/export const Clicks[\s\S]*?runScenario\(ctx, (.*)\),\n/)![1];
    const steps = JSON.parse(play).steps;
    expect(steps.length).toBe(2);
    for (const step of steps) expect(lines[step.line - 1]).toContain(step.text);
  });

  test('a story with no steps has no play function', () => {
    expect(code).toMatch(/export const Default = \{\n  name: "Default",\n\};/);
  });
});

test('the same feature as a classic .feature file compiles to the same stories', async () => {
  const gherkin = `@autodocs
Feature: Example/Button

  Background:
    Given the following arguments:
      | name     | control | default | options               |
      | primary  | boolean |         |                       |
      | type     | select  | button  | button, submit, reset |

  Scenario: Default

  Scenario: Primary
    Given the component is "primary"
    Then the "Button" button's class should include "primary"

  @decorator:ClickCounter @fn:onclick
  Rule: Clicks

    Scenario: Clicks
      Given the component has a "type" of "submit"
      When I click on the "Button" button
      Then the "Button" button should have a "click" count of 1
`;
  // Apart from the file name, the Feature name and line numbers, the output is the same.
  const normalize = (code: string) => code
    .replace(/^\/\/ Generated.*\n/, '')
    .replace(/"feature":"[^"]*"/g, '')
    .replace(/"line":\d+/g, '');
  expect(normalize(await compile('Button.feature', gherkin))).toBe(normalize(await compile('Button.feature.md', buttonMd)));
});

test('the feature files in tests/features compile', async () => {
  for (const file of ['Button.feature', 'Button.feature.stories.md']) {
    expect(index(await compile(file)).indexInputs.length).toBeGreaterThan(0);
  }
});

describe('Markdown front matter', () => {
  test('overrides the title and component, and adds decorators', async () => {
    const src = `---\ntitle: Widgets/Fancy Button\ncomponent: ./svelte/Button.svelte\ndecorators: [ClickCounter]\n---\n# Feature: Button\n\n## Scenario: One\n* Then the component is rendered\n`;
    const code = await compile('Fancy.feature.md', src);
    expect(index(code).meta.title).toBe('Widgets/Fancy Button');
    expect(code).toMatch(/export default \{[^]*decorators: \[decorators\["ClickCounter"\]\],\n\};/);
    expect(code).toContain('"line":9');
  });
});

describe('Scenario Outlines', () => {
  test('become one story per Examples row, with <params> substituted', async () => {
    const src = `Feature: Button\n  Scenario Outline: The <type> button\n    Given the component has a "type" of "<type>"\n    Then the component is rendered\n\n    Examples:\n      | type   |\n      | submit |\n      | reset  |\n`;
    const code = await compile('Button.feature', src);
    expect(index(code).indexInputs.map((s) => s.name)).toEqual(['The submit button', 'The reset button']);
    expect(code).toContain('args: { "type": "reset" }');
  });
});

describe('Errors', () => {
  test('an undefined setup step fails with the file and line', async () => {
    const src = `Feature: Button\n  Scenario: One\n    Given the moon is "blue"\n`;
    await expect(compile('Button.feature', src)).rejects.toThrow(/Button\.feature:3\nUndefined setup step: "the moon is "blue""/);
  });

  test('a Given after a When is a runtime step, not a setup step', async () => {
    const src = `Feature: Button\n  Scenario: One\n    When the component is rendered\n    Given the moon is "blue"\n`;
    await expect(compile('Button.feature', src)).resolves.toContain('"text":"the moon is \\"blue\\"","type":"Context"');
  });

  test('a missing component lists every path tried', async () => {
    const src = `Feature: Nothing\n  Scenario: One\n    Then the component is rendered\n`;
    const err = await compile('Nothing.feature', src).catch((e) => e);
    expect(err.message).toContain('Could not find the component "Nothing"');
    expect(err.message).toContain(path.join(features, 'Nothing.svelte'));
    expect(err.message).toContain(path.join(svelte, 'Nothing.jsx'));
  });

  test('decorator tags without a decorators module fail clearly', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qp-sb-'));
    fs.writeFileSync(path.join(dir, 'Lonely.svelte'), '<button>hi</button>');
    const src = `@decorator:Missing\nFeature: Lonely\n  Scenario: One\n    Then the component is rendered\n`;
    await expect(compileFeature(src, path.join(dir, 'Lonely.feature'))).rejects.toThrow(/no decorators module was found/);
    fs.rmSync(dir, { recursive: true });
  });
});

// Several Storybooks in one process (here, the svelte, vue and react projects) share the setup step
// registry, so one reloading its step files mustn't clear the registry while another is compiling.
test('several compilers can compile at the same time', async () => {
  const { FeatureCompiler } = await import('../src/node');
  const compilers = ['svelte', 'vue', 'react'].map((framework) => new FeatureCompiler({
    root: features,
    componentDir: framework,
    steps: '*.steps.js',
  }));
  const id = path.join(features, 'Button.feature');
  const src = fs.readFileSync(id, 'utf8');
  const results = await Promise.allSettled(compilers.flatMap((c) => [c.compile(src, id), c.compile(src, id)]));
  expect(results.filter((r) => r.status === 'rejected').map((r: any) => r.reason.message.split('\n')[0])).toEqual([]);
});
