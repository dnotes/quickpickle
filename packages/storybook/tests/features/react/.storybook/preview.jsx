/**
 * Renames lowercase DOM-style handlers (`onclick`) to React's prop form (`onClick`),
 * so stories can use the same arg names in every framework.
 * @param {Record<string, unknown>} args
 */
const toReactProps = (args) => Object.fromEntries(
  Object.entries(args).map(([key, value]) => [
    /^on[a-z]/.test(key) && typeof value === 'function' ? `on${key[2].toUpperCase()}${key.slice(3)}` : key,
    value,
  ]),
);

/** @type { import('@storybook/react-vite').Preview } */
const preview = {
  parameters: {
    layout: 'centered',
  },
  render: (args, { component: Component }) => <Component {...toReactProps(args)} />,
};

export default preview;
