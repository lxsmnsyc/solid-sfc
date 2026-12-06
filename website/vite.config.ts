import { readFile } from 'node:fs/promises';
import type { ServerResponse } from 'node:http';
import path from 'node:path';
import solidSFC from 'solid-sfc/vite';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import markdown from './plugins/markdown.ts';

// The compiler runs in the browser on WebAssembly with threads, which need
// cross-origin isolation. Cloudflare Pages sends the same headers from
// public/_headers.
const isolation = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
};

// Link previews need absolute URLs. `SITE_URL` overrides the production
// domain, for a preview or another host.
const SITE_URL = process.env.SITE_URL ?? 'https://solid-sfc.pages.dev';

/**
 * Start mode answers every page request with the server render, so the dev
 * server no longer serves `preview.html`, the page of the playground's
 * preview frame. This serves it. `vite.preview.config.ts` builds it.
 */
function previewFrame(): Plugin {
  return {
    name: 'website:preview-frame',
    apply: 'serve',
    configureServer(server) {
      async function serve(request: { url?: string }, response: ServerResponse): Promise<boolean> {
        if (request.url?.split('?')[0] !== '/preview.html') {
          return false;
        }
        const file = path.join(server.config.root, 'preview.html');
        const html = await server.transformIndexHtml('/preview.html', await readFile(file, 'utf8'));
        response.setHeader('Content-Type', 'text/html');
        response.end(html);
        return true;
      }
      server.middlewares.use((request, response, next) => {
        serve(request, response).then((served) => {
          if (!served) {
            next();
          }
        }, next);
      });
    },
  };
}

/** Adds the isolation headers to a response. */
function addHeaders(
  _request: unknown,
  response: { setHeader(name: string, value: string): void },
  next: () => void,
): void {
  for (const [name, value] of Object.entries(isolation)) {
    response.setHeader(name, value);
  }
  next();
}

/**
 * Start mode answers pages itself, so `server.headers` and `preview.headers`
 * miss them. This sets the isolation headers on every response.
 */
function isolate(): Plugin {
  return {
    name: 'website:isolate',
    configureServer(server) {
      server.middlewares.use(addHeaders);
    },
    configurePreviewServer(server) {
      server.middlewares.use(addHeaders);
    },
  };
}

export default defineConfig({
  // `BASE` is the path the site is served from, such as `/solid-sfc/`.
  base: process.env.BASE ?? '/',
  // Start mode renders `src/App.solid` inside `src/Document.solid` on the
  // server and hydrates it in the browser. `scripts/prerender.ts` writes
  // every page to HTML after the build.
  // `isolate` and `previewFrame` come first, so their middleware runs before
  // the page handler of start mode.
  plugins: [isolate(), previewFrame(), markdown(), solidSFC({ solid: { start: true, ssr: true } })],
  define: {
    'import.meta.env.SITE_URL': JSON.stringify(SITE_URL),
  },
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
  },
});
