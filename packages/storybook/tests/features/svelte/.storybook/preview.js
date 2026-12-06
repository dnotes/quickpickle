import { createRawSnippet } from 'svelte';

/**
 * Wraps plain text in a snippet so it can be passed as `children`.
 * Raw snippets must render a single element, so the text goes in a <span>;
 * it is escaped, since raw snippets render HTML.
 * @param {string} text
 */
const text = (text) => createRawSnippet(() => ({
  render: () => `<span>${String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')}</span>`,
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
