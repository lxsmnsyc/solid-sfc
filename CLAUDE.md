# solid-sfc

Single-file components (`.solid` files) for SolidJS 2.0. pnpm monorepo, Node 22 or later. `README.md` lists the packages and the setup commands.

## Layout

- `packages/solid-sfc`: the compiler (`src/compile.ts`, `template.ts`, `control.ts`, `style.ts`, `script.ts`) and the bundler plugins (`vite.ts`, `rollup.ts`, `rolldown.ts`, `webpack.ts`, `rspack.ts`, `esbuild.ts`, all built on `plugin.ts`). `src/runtime.ts` is the `solid-sfc/runtime` entry.
- `packages/solid-sfc/src/labels`: a vendored copy of the solid-labels compiler. Read its `CLAUDE.md` before editing it, and record every local change there.
- `packages/language-core`: the Volar language plugin. `language-server`, `typescript-plugin`, `tsc` and `vscode` build on it.
- `examples/tasks` and `examples/ssr`: example apps. Not published.
- `website`: the docs site and playground, built with solid-sfc itself. The docs are Markdown in `website/docs`, which GitHub also renders. `website/README.md` covers the build and the deploy.
- `roadmaps/`: parallel roadmaps. Each has its own `CLAUDE.md` for agents working on a node.

## Build and test

Packages and the website import the built `dist` of their workspace dependencies. Run `pnpm build` before testing a dependent package, typechecking, or starting the website.

```bash
pnpm build
pnpm test
pnpm typecheck
pnpm lint
pnpm format:check
pnpm website        # builds the packages, then starts the site
```

Run one package's tests from its folder: `cd packages/solid-sfc && npx vitest run test/style.test.ts`. Snapshot tests live in `test/__snapshots__`; update them only when the output change is intended.

## Lint and format

- oxlint and oxfmt. Run them on the files you changed, and fix only what you added.
- TypeScript style: for-of loops instead of callback Array methods, function declarations whose names start with a verb.

## Website

- The site follows the Banig design system (`~/Documents/GitHub/banig`: `README.md`, `tokens.json` and the component guidelines). Tokens are in `website/src/styles/tokens.css`, Banig's class anatomy in `website/src/styles/banig.css`. Component styles use tokens only. A raw hex value in a site stylesheet is a bug.
- The playground needs cross-origin isolation (WebAssembly threads). Keep the COOP and COEP headers in `website/public/_headers` and in the Vite dev and preview servers.
- The site deploys to Cloudflare Pages at https://solid-sfc.pages.dev. `website/vercel.json` only redirects the old Vercel URL there.
- Pages are server-rendered with start mode and prerendered by `website/scripts/prerender.ts`. Code that runs during render must be SSR-safe: no `window`, `document` or `localStorage` outside effects, `$settled` and event handlers, and the first client render must match the server's.

## Pull requests and releases

- Branch from `main`. Commit messages and PR titles use Conventional Commits (`feat(style): ...`, `fix(labels): ...`).
- Add a changeset (`pnpm changeset`) for every change users of a published package see: `patch` for fixes, `minor` for new features. Skip it for tests, docs, CI, the website and the examples (`website`, `tasks` and `ssr` are ignored by changesets).
- Merging to `main` runs `.github/workflows/release.yml`, which opens the version PR or publishes to npm.

## Docs

- Write docs as if the current branch is published. No "not released yet" notes.
- Plain, short sentences. Address the reader as "you". Show a working snippet before explaining it.
