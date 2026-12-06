/** @type { import('@storybook/vue3-vite').StorybookConfig } */
const config = {
  stories: ['../**/*.stories.@(js|ts)', '../../*.feature', '../../*.feature.stories.md'],
  addons: [
    {
      name: '@quickpickle/storybook',
      // Components live in this framework's folder; the feature files are shared.
      options: { componentDir: '..' },
    },
  ],
  framework: {
    name: '@storybook/vue3-vite',
    options: {},
  },
};

export default config;
