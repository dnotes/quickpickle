import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite already resolves `.jsx`, so the shared stories file can import `./Button` as-is.
export default defineConfig({
  plugins: [react()],
});
