import { createRawSnippet } from 'svelte';

/**
 * Wraps plain text in a snippet so it can be passed as `children`.
 * The text is escaped, since raw snippets render HTML.
 * @param {string} text
 */
const text = (text) => createRawSnippet(() => ({
  render: () => String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;'),
}));

/** @type { import('@storybook/svelte').Preview } */
const preview = {
  parameters: {
    layout: 'centered',
  },
  // `children` is edited as a string in Controls, then converted to a snippet here.
  render: ({ children, ...args }, { component }) => ({
    Component: component,
    props: { ...args, children: text(children) },
  }),
};

export default preview;
