# Styles

`<style>` blocks hold CSS that only applies to the elements of the component.

```html
<style>
  .list .item {
    padding: 0.25rem;
  }
</style>

<ul class="list">
  <li class="item">One</li>
</ul>
```

The styles of a component are added to the page while the component is rendered, as in solid-styled:

- The first instance of a component adds a `<style s:id="s-x1y2z3">` to the head. The last instance to be removed removes it. A page only loads the CSS of the components it shows.
- On the server, the stylesheet goes into the head of the document, so the page is styled before scripts run. When the page hydrates, the components use that `<style>` instead of adding another.
- In Vite, Vite still processes the CSS, so its PostCSS setup and minification apply. With the other bundlers, the plugin compiles the CSS itself. The CSS ships inside the JavaScript of the component, and the build writes no `.css` file for it.

The compiled component calls `useStyle` from `solid-sfc/runtime` at its start:

```tsx
import { useStyle as __useStyle } from 'solid-sfc/runtime';
import __stylesheet from './List.solid?solid-sfc&type=style&inline&lang.css';

export default function List() {
  __useStyle('s-x1y2z3', __stylesheet);
  // ...
}
```

Without a bundler plugin, as in `compile()`, the stylesheet is a string in the module.

Stylesheets are minified, without comments and the whitespace that CSS does not need. Vite minifies them in production builds. With the other bundlers, the plugin minifies them unless `dev` is set. `compile()` on its own minifies CSS unless `dev` is set, and keeps SCSS and Less as they are written, because it cannot compile them.

## How scoping works

The compiler adds an `s-<hash>` attribute to every native element and [dynamic tag](./markup.md#dynamic-tags) in the markup, and adds the same attribute to each selector:

```html
<ul s-x1y2z3 class="list">
  <li s-x1y2z3 class="item">One</li>
</ul>
```

```css
.list .item[s-x1y2z3] {
  padding: 0.25rem;
}
```

- Only the last part of each selector gets the attribute. `.list .item` matches an `.item` of this component inside any `.list`, even one from a parent component.
- The attribute goes before pseudo-elements: `p::before` becomes `p[s-x1y2z3]::before`.
- Rules inside `@media`, `@supports` and other at-rules are scoped too.
- In nested CSS, a part that starts with `&` is not scoped again, because its parent already is: `.a { &:hover { } }` becomes `.a[s-x1y2z3] { &:hover { } }`.
- With a bundler plugin, the hash comes from the path of the file relative to the project root, which is the Vite root or the `root` option, so it is the same on every build. `compile()` hashes `filename`, unless `scope` is given.

Elements passed as children to other components get the attribute too, because they are written in this file:

```html
<Card>
  <h2 class="title">Scoped</h2>
</Card>
```

Elements that another component renders itself are not scoped, and the styles of this component do not apply to them.

## Global styles

`:global(...)` removes scoping from part of a selector:

```css
/* Matches .item of this component inside any .dark element. */
:global(.dark) .item {
  color: white;
}

/* Matches any p inside .content of this component, such as HTML from innerHTML. */
.content :global(p) {
  margin: 0;
}

/* Matches every body element. */
:global(body) {
  margin: 0;
}
```

A `<style global>` block is not scoped at all:

```html
<style global>
  body {
    margin: 0;
    font-family: system-ui, sans-serif;
  }
</style>
```

An `@global` block in a scoped `<style>` holds rules that are not scoped:

```css
@global {
  body {
    margin: 0;
  }
}

.item {
  color: white;
}
```

```css
body {
  margin: 0;
}

.item[s-x1y2z3] {
  color: white;
}
```

- `@global` can be inside `@media` and other at-rules.
- `@keyframes` inside `@global` keep their name.
- `@global` takes no parameters, and its rules cannot have interpolations.

A file can have scoped and global `<style>` blocks together.

## Keyframes

`@keyframes` names in scoped blocks get the hash as a suffix, so animations of different components do not clash. `animation` and `animation-name` declarations in the same component use the new name:

```css
@keyframes fade {
  from { opacity: 0; }
}

.item {
  animation: fade 1s;
}
```

```css
@keyframes fade-x1y2z3 {
  from { opacity: 0; }
}

.item[s-x1y2z3] {
  animation: fade-x1y2z3 1s;
}
```

## Reactive values

`${expression}` in a declaration value inserts a value from the script. It updates when the expression changes.

```html
<script>
  let size = $signal(16);
</script>

<style>
  p {
    font-size: ${size}px;
    color: ${size > 20 ? 'red' : 'inherit'};
  }
</style>

<p>Hello</p>
```

Each interpolation becomes a CSS variable. The compiler sets the variables in the `style` attribute of every scoped element:

```css
p[s-x1y2z3] {
  font-size: var(--s-x1y2z3-0);
  color: var(--s-x1y2z3-1);
}
```

```tsx
const __styleVariables = () => ({
  '--s-x1y2z3-0': `${size()}px`,
  '--s-x1y2z3-1': size() > 20 ? 'red' : 'inherit',
});

<p s-x1y2z3 style={__styleVariables()}>Hello</p>;
```

- Text that touches the interpolation, such as `px` in `${size}px` or `#` in `#${hex}`, becomes part of the variable value. `var()` cannot be joined with other text in CSS.
- A `style` attribute on the element is merged with the variables. Its own values stay.
- A spread such as `{...props}` keeps its `style`. A spread source with a `style` key gets the variables merged into that style.
- Interpolations are only allowed in declaration values. They are not allowed in selectors, at-rules, property names, `<style global>` blocks or `@global` blocks.
- The expression must not be empty.

## SCSS and Less

`lang="scss"` and `lang="less"` use a preprocessor. Install `sass` or `less` in your project. In Vite, any preprocessor that Vite supports works, such as `sass-embedded`:

```bash
pnpm add -D sass
```

```html
<style lang="scss">
  $accent: #7c3aed;

  .card {
    border-color: $accent;

    &__title {
      font-size: ${size}px;
    }
  }
</style>
```

The compiler scopes the selectors in the SCSS or Less source, and the bundler plugin compiles the result. In Vite, Vite compiles it, so `css.preprocessorOptions` apply. With the other bundlers, the plugin compiles it with the `sass` or `less` package of the project. `compile()` on its own cannot compile them, and warns with `css-preprocessor`.

- The scope attribute goes at the start of each compound, so a suffix like `&__title` joins the parent: `[s-x1y2z3].card__title`.
- Placeholder selectors such as `%shared` are not scoped. The selectors that `@extend` them are.
- Less mixin definitions such as `.mixin()` are not scoped.
- `${expression}` works as in CSS. SCSS and Less `//` comments are comments for interpolations too.
- Every `<style>` block of a file must use the same `lang`.

## Content Security Policy

A `style-src` directive without `'unsafe-inline'` blocks `<style>` elements that do not have its nonce. Create a random nonce for each response, send it in the header, and pass it to the render:

```text
Content-Security-Policy: style-src 'self' 'nonce-r4nd0m'
```

```tsx
renderToString(() => <App />, { nonce: 'r4nd0m' });
```

- On the server, the stylesheets get the nonce of the render, as other head tags do.
- In the browser, a stylesheet added after the first render, such as the styles of a component that was not server rendered, gets the nonce of the server rendered stylesheets.
- A page without server rendered stylesheets gives the nonce in a meta tag. Vite reads the same tag for its own styles, through `html.cspNonce`:

```html
<meta property="csp-nonce" nonce="r4nd0m" />
```

The CSS variables of [reactive values](#reactive-values) are set in the `style` attribute of elements. A nonce does not cover `style` attributes, so server rendered pages that use reactive values also need `style-src-attr 'unsafe-inline'`. In the browser, Solid sets them through `element.style`, which a CSP does not block.

## Unused selectors

The compiler warns about scoped selectors that no element in the file can match:

```text
[plugin solid-sfc] css-unused-selector: Unused CSS selector ".title" (src/Card.solid:12:3)
```

The editor shows the same warnings.

- Only the scoped part of a selector is checked. In `.list .item`, the compiler checks `.item`, because `.list` can be an element of another component.
- Classes from `class="a b"` and from the keys of `class={ active: on }` are known. A `class` or `id` set by an expression, or a spread such as `{...props}`, can be anything, so every class or id selector matches that element.
- Selectors in `:global(...)`, `@global` and `<style global>` blocks are not checked, and neither are selectors that a preprocessor builds, such as `.btn-#{$name}`.
- A [dynamic tag](./markup.md#dynamic-tags) such as `<{tag}>` can be any element, so every tag selector matches it.
- Elements that a child component renders are not scoped, so they never count.

## Syntax errors

CSS syntax errors point at the line and column in the `.solid` file, for example `Unclosed block (App.solid:12:3)`. Errors from the rules above:

| Message                                                 | Cause                                                     |
| ------------------------------------------------------- | --------------------------------------------------------- |
| `Interpolations are only allowed in declaration values` | `${...}` is in a selector, an at-rule or a property name. |
| `A global style cannot have interpolations`             | `${...}` is in a `<style global>` or `@global` block.     |
| `@global takes no parameters`                           | `@global` has text before its `{`.                        |
| `Empty interpolation`                                   | `${}` has no expression.                                  |
| `All <style> blocks of a file must have the same lang`  | The blocks mix `css`, `scss` and `less`.                  |
| `Unsupported style lang "x". Use css, scss or less`     | `lang` is another language.                               |
