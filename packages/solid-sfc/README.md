# solid-sfc

> Single-file components for SolidJS 2.0.

A `.solid` file holds one component. It has three parts:

- A `<script>` block with the component code. It supports compile-time functions such as `$signal`.
- `<style>` blocks. They are scoped to the component.
- Markup. It is JSX with a shorter attribute syntax.

```html
<script>
  interface Props {
    initial: number;
  }

  const props = $props<Props>();
  let count = $signal(props.initial);
</script>

<style>
  button {
    color: ${count > 10 ? 'red' : 'black'};
  }
</style>

<button onClick=(() => count++)>Count: {count}</button>
```

## Documentation

Read the [documentation](https://solid-sfc.pages.dev/docs).

- [Getting started](https://solid-sfc.pages.dev/docs/getting-started)
- [Components](https://solid-sfc.pages.dev/docs/components)
- [Markup](https://solid-sfc.pages.dev/docs/markup)
- [Control flow](https://solid-sfc.pages.dev/docs/control-flow)
- [Reactivity](https://solid-sfc.pages.dev/docs/reactivity)
- [Styles](https://solid-sfc.pages.dev/docs/styles)
- [Tooling](https://solid-sfc.pages.dev/docs/tooling)
- [Migrating from 0.x](https://solid-sfc.pages.dev/docs/migration)

## Install

```bash
pnpm add solid-js @solidjs/web solid-sfc
pnpm add -D vite @solidjs/vite-plugin @solid-sfc/tsc
```

## Setup

The Vite plugin includes `@solidjs/vite-plugin`, so do not add that plugin again.

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import solidSFC from 'solid-sfc/vite';

export default defineConfig({
  plugins: [solidSFC()],
});
```

Add the types to `tsconfig.json`:

```json
{
  "compilerOptions": {
    "types": ["solid-sfc/client"]
  }
}
```

Rollup, Rolldown, webpack, Rspack and esbuild have plugins too: `solid-sfc/rollup`, `solid-sfc/rolldown`, `solid-sfc/webpack`, `solid-sfc/rspack` and `solid-sfc/esbuild`. See [Tooling](https://solid-sfc.pages.dev/docs/tooling).

## Compiler API

`compile` turns a `.solid` file into TSX and CSS. See [Tooling](https://solid-sfc.pages.dev/docs/tooling#compiler-api).

```ts
import { compile } from 'solid-sfc';

const { code, map, css } = compile(source, { filename: 'Counter.solid' });
```

## License

MIT © [lxsmnsyc](https://github.com/lxsmnsyc)
