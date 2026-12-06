// Step definitions for Button.feature.stories.md.
// This is a test fixture, not the step library that @quickpickle/storybook will ship.
import { defineSetupStep, When, Then } from '@quickpickle/storybook';
import { expect } from 'storybook/test';

/**
 * Parses a value from a feature file as JSON where possible, so `true` and `3` aren't strings.
 * @param {string} value
 */
const parse = (value) => {
  try { return JSON.parse(value); }
  catch { return value; }
};

// ================
// Setup steps: evaluated when the feature is compiled, and written into the story

defineSetupStep('the following arguments:', (draft, table) => {
  for (const { name, control, default: value, options } of table.hashes()) {
    draft.argTypes[name] = {
      ...(control && { control }),
      ...(options && { options: options.split(/\s*,\s*/) }),
    };
    if (value !== '' && value !== undefined) draft.args[name] = parse(value);
  }
});

defineSetupStep('the component is {string}', (draft, prop) => {
  draft.args[prop] = true;
});

defineSetupStep('the component has a/an {string} of {string}', (draft, prop, value) => {
  draft.args[prop] = parse(value);
});

// ================
// Runtime steps: run in the story's play function

/**
 * Finds an element in the story. "element" means `identifier` is a CSS selector;
 * any other word is an ARIA role, with `identifier` as the accessible name.
 * @param {import('@quickpickle/storybook').StorybookWorld} world
 */
const locate = async (world, identifier, role) => {
  if (role === 'element') {
    const el = world.canvasElement.querySelector(identifier);
    if (!el) throw new Error(`No element matches "${identifier}"`);
    return el;
  }
  return world.canvas.findByRole(role, { name: identifier });
};

When('the component is rendered', async (world) => {
  await expect(world.canvasElement.children.length).toBeGreaterThan(0);
});

When('I click on the {string} {word}', async (world, identifier, role) => {
  await world.userEvent.click(await locate(world, identifier, role));
});

When('the {string} {word} is active', async (world, identifier, role) => {
  (await locate(world, identifier, role)).focus();
});

When('I type the {string} key', async (world, key) => {
  await world.userEvent.keyboard(`{${key}}`);
});

Then("the {string} {word}'s {word} should include/be {string}", async (world, identifier, role, attribute, value) => {
  const el = await locate(world, identifier, role);
  if (world.info.step.includes(' should include ')) {
    await expect((el.getAttribute(attribute) ?? '').split(/\s+/)).toContain(value);
  }
  else {
    await expect(el).toHaveAttribute(attribute, value);
  }
});

Then('the {string} {word} should have a/an {string} attribute', async (world, identifier, role, attribute) => {
  await expect(await locate(world, identifier, role)).toHaveAttribute(attribute);
});

Then('the {string} {word} should have a/an {string} count of {int}', async (world, identifier, role, event, count) => {
  await locate(world, identifier, role);
  const spy = world.args[`on${event}`];
  if (!spy?.mock) throw new Error(`No spy for "on${event}". Tag the scenario with \`@fn:on${event}\`.`);
  await expect(spy).toHaveBeenCalledTimes(count);
});
