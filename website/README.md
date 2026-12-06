# solid-sfc website

The documentation and the playground of solid-sfc, built with solid-sfc itself.

- [`docs/`](./docs) holds the documentation as Markdown. GitHub shows it as is, and the site renders it with [`plugins/markdown.ts`](./plugins/markdown.ts).
- Code is highlighted with [twinkleplop](https://twinkleplop.pngwn.at). [`src/highlight/solid.ts`](./src/highlight/solid.ts) is a twinkleplop language for `.solid` files.
- The site follows the Banig design system, shared by the sites of lxsmnsyc. [`src/styles/tokens.css`](./src/styles/tokens.css) holds its tokens with Solid's blue as the accent, and [`src/styles/banig.css`](./src/styles/banig.css) its class anatomy. Page styles use the tokens only.
- The playground runs the compiler in the browser. Its parser is WebAssembly with threads, which needs cross-origin isolation: the dev and preview servers send the headers, and Cloudflare Pages sends them from [`public/_headers`](./public/_headers).
- Every page is rendered on the server with the start mode of `@solidjs/vite-plugin` and hydrates in the browser. [`src/Document.solid`](./src/Document.solid) is the HTML document, with the title, description, canonical URL and Open Graph tags of the page from [`src/routes.ts`](./src/routes.ts). [`src/App.solid`](./src/App.solid) is the app inside it. The playground loads its chunk after hydration, because the compiler only runs in the browser.
- The preview of the playground removes types with `oxc-transform` and compiles the JSX with the WebAssembly build of `@solidjs/compiler`, both loaded when the preview first opens. [`preview.html`](./preview.html) runs the result in a frame with its own copy of Solid, so the component can import `solid-js`, `@solidjs/web` and `solid-sfc/runtime`.

Run it from the root of the repository. `pnpm build` builds the packages that the site uses.

```bash
pnpm install
pnpm build
pnpm --filter website dev
```

`pnpm --filter website build` writes a static site to `dist/client` in three steps:

1. `vite build` builds the app for the browser into `dist/client` and the server handler into `dist/server`.
2. `vite build -c vite.preview.config.ts` builds [`preview.html`](./preview.html), the page of the playground's preview frame, into `dist/client`.
3. [`scripts/prerender.ts`](./scripts/prerender.ts) renders every page with the server handler and writes it as HTML: `index.html`, `playground.html`, `docs.html`, `docs/<page>.html` and `404.html`.

`SITE_URL` sets the domain of the absolute URLs in the head. It defaults to https://solid-sfc.pages.dev. Set `BASE` when the site is served from a subpath, as in `BASE=/solid-sfc/ pnpm --filter website build`.

`og/render.sh` renders `og/og.html` to `public/og.png` with headless Chrome. Bump the `?v=` of the image in `src/Document.solid` after a change.

## Deploying

The site is on Cloudflare Pages at https://solid-sfc.pages.dev, from the Git integration. In the Pages project:

- Production branch: `main`.
- Root directory: the repository root, so pnpm sees the workspace.
- Build command: `pnpm --filter "website..." build`. It builds the packages the site uses, then the site.
- Build output directory: `website/dist/client`.
- Environment variables: `NODE_VERSION=24` and `PNPM_VERSION=12.7.0`, the version in `packageManager`.
- Build watch paths: include `website/*`, `packages/solid-sfc/*`, `package.json`, `pnpm-lock.yaml` and `pnpm-workspace.yaml`.

[`public/_headers`](./public/_headers) sends the cross-origin isolation headers and caches `/assets` forever. Pages serves `docs/markup.html` at `/docs/markup`, and answers paths without a page with `404.html` and a 404 status.

The old Vercel project only redirects every path to Cloudflare Pages with a 308. [`vercel.json`](vercel.json) skips the install and the build, and deploys only when it changes on `main`.
