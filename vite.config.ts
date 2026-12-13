import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative asset URLs, so the build works under any path prefix (e.g. rit.net/hollow/).
  base: './',
  plugins: [react()],
  // Listen on all interfaces, so phones and other computers on the network can load the dev server.
  server: { host: true },
  preview: { host: true },
});
