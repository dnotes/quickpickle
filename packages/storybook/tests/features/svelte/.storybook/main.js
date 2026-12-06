/** @type { import('@storybook/svelte-vite').StorybookConfig } */
const config = {
  stories: ['../**/*.stories.@(js|ts|svelte)', '../../*.feature', '../../*.feature.stories.md'],
  addons: [
    {
      name: '@quickpickle/storybook',
      // Components live in this framework's folder; the feature files are shared.
      options: { componentDir: '..' },
    },
  ],
  framework: {
    name: '@storybook/svelte-vite',
    options: {},
  },
};

export default config;
