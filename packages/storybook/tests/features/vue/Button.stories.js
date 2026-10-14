import Button from './Button';
import { ClickCounter, BasicForm } from './decorators';
import { expect, fn } from 'storybook/test';

// This file is identical for every framework. Framework-specific pieces live in:
// - `.storybook/preview`: the `render` that turns `children` text into content
// - `decorators/index`: the decorators, as ready-to-use functions
// - `vite.config.js`: lets `./Button` resolve to the framework's component file

const meta = {
  title: 'Example/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    primary: { control: 'boolean' },
    children: { control: 'text' },
    disabled: { control: 'boolean' },
    type: {
      control: 'select',
      options: ['button', 'submit', 'reset'],
    },
  },
  args: {
    type: 'button',
    children: 'Button',
  },
};

export default meta;

export const Default = {};

export const Primary = {
  args: {
    primary: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toHaveClass('primary');
  },
};

export const Submit = {
  args: {
    type: 'submit',
    children: 'Submit',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toHaveAttribute('type', 'submit');
  },
};

export const Clicks = {
  args: {
    onclick: fn(),
  },
  decorators: [ClickCounter],
  play: async ({ args, canvas, userEvent }) => {
    await expect(args.onclick).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button'));
    await userEvent.click(canvas.getByRole('button'));
    await expect(args.onclick).toHaveBeenCalledTimes(2);
  },
};

export const Disabled = {
  args: {
    disabled: true,
    onclick: fn(),
  },
  decorators: [ClickCounter],
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button');
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onclick).not.toHaveBeenCalled();
  },
};

export const Forms = {
  args: {
    type: 'submit',
    onclick: fn(),
  },
  decorators: [BasicForm],
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('textbox');
    const button = canvas.getByRole('button');
    await expect(button).toHaveAttribute('type', 'submit');
    // Pressing Enter in a field submits the form via a synthetic click on its submit button.
    await userEvent.type(input, '{Enter}');
    await expect(args.onclick).toHaveBeenCalledTimes(1);
    await userEvent.click(button);
    await expect(args.onclick).toHaveBeenCalledTimes(2);
  },
};
