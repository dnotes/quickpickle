import { computed } from 'vue';

/**
 * Renames lowercase DOM-style handlers (`onclick`) to Vue's listener form (`onClick`),
 * so stories can use the same arg names in every framework.
 * @param {Record<string, unknown>} args
 */
const toVueProps = (args) => Object.fromEntries(
  Object.entries(args).map(([key, value]) => [
    /^on[a-z]/.test(key) && typeof value === 'function' ? `on${key[2].toUpperCase()}${key.slice(3)}` : key,
    value,
  ]),
);

/** @type { import('@storybook/vue3-vite').Preview } */
const preview = {
  parameters: {
    layout: 'centered',
  },
  // `children` is edited as a string in Controls, then rendered into the default slot here.
  render: (args, { component }) => ({
    components: { Component: component },
    setup() {
      const props = computed(() => {
        const { children, ...rest } = args;
        return toVueProps(rest);
      });
      return { args, props };
    },
    template: '<Component v-bind="props">{{ args.children }}</Component>',
  }),
};

export default preview;
