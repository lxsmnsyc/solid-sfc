import { defineConfig } from 'vite';

/**
 * Builds `preview.html`, the page that the playground loads in its preview
 * frame, into the client output of the site. It runs after `vite build`,
 * whose start mode builds only the app.
 */
export default defineConfig({
  base: process.env.BASE ?? '/',
  build: {
    target: 'es2023',
    outDir: 'dist/client',
    emptyOutDir: false,
    rolldownOptions: { input: { preview: 'preview.html' } },
  },
});
