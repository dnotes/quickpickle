import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  resolve: {
    // Lets the shared stories file import `./Button` without a framework-specific extension.
    extensions: ['.svelte', '.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json'],
  },
  plugins: [svelte()],
});
