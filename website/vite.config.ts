import solidSFC from 'solid-sfc/vite';
import { defineConfig } from 'vite';
import markdown from './plugins/markdown.ts';

// The compiler runs in the browser on WebAssembly with threads, which need
// cross-origin isolation.
const isolation = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
};

export default defineConfig({
  // `BASE` is the path the site is served from, such as `/solid-sfc/`.
  base: process.env.BASE ?? '/',
  plugins: [markdown(), solidSFC()],
  server: { headers: isolation },
  preview: { headers: isolation },
  // The WebAssembly packages load their files relative to their own modules.
  optimizeDeps: {
    exclude: [
      'oxc-parser',
      '@oxc-parser/binding-wasm32-wasi',
      'oxc-transform',
      '@oxc-transform/binding-wasm32-wasip1',
      '@solidjs/compiler-wasm32-wasi',
    ],
  },
  worker: { format: 'es' },
  // The playground chunk holds the compiler and PostCSS.
  build: {
    target: 'es2023',
    chunkSizeWarningLimit: 700,
    // The preview frame of the playground is a page of its own.
    rolldownOptions: { input: { main: 'index.html', preview: 'preview.html' } },
  },
});
