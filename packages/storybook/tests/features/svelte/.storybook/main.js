/** @type { import('@storybook/svelte-vite').StorybookConfig } */
const config = {
  stories: ['../**/*.stories.@(js|ts|svelte)'],
  framework: {
    name: '@storybook/svelte-vite',
    options: {},
  },
};

export default config;
